import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { NotificationOutboxService } from "../notifications/notification-outbox.service";
import { CreateInformationRequestDto } from "./dto/create-information-request.dto";
import { InformationResponseDto } from "./dto/information-response.dto";
import {
  InformationRequestItemRule,
  normalizeInformationRequestItems,
  validateInformationResponse,
} from "./information-request.rules";

type ResponsePayload = {
  answers: Record<string, unknown>;
  fileIds: Record<string, string[]>;
};

const REQUEST_WITH_DETAILS = {
  items: { orderBy: { sortOrder: "asc" as const } },
  responses: { orderBy: { revision: "desc" as const } },
  reminders: { orderBy: { sentAt: "desc" as const } },
};

function asJson(value: unknown): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function parsePayload(value: unknown): ResponsePayload {
  if (!value || typeof value !== "object") return { answers: {}, fileIds: {} };
  const payload = value as Record<string, unknown>;
  return {
    answers:
      payload.answers && typeof payload.answers === "object"
        ? (payload.answers as Record<string, unknown>)
        : {},
    fileIds:
      payload.fileIds && typeof payload.fileIds === "object"
        ? Object.fromEntries(
            Object.entries(payload.fileIds as Record<string, unknown>).map(
              ([key, ids]) => [
                key,
                Array.isArray(ids)
                  ? ids.filter((id) => typeof id === "string")
                  : [],
              ],
            ),
          )
        : {},
  };
}

function normalizePayload(dto: InformationResponseDto): ResponsePayload {
  const fileIds = dto.fileIds ?? {};
  return {
    answers: dto.answers ?? {},
    fileIds: Object.fromEntries(
      Object.entries(fileIds).map(([key, ids]) => [
        key,
        Array.isArray(ids) ? ids.map(String) : [],
      ]),
    ),
  };
}

function dueDate(value?: string): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime()))
    throw new BadRequestException("L’échéance est invalide");
  if (parsed <= new Date())
    throw new BadRequestException("L’échéance doit être dans le futur");
  return parsed;
}

function itemRules(
  items: Array<Record<string, unknown>>,
): InformationRequestItemRule[] {
  return normalizeInformationRequestItems(items);
}

function publicItem(item: InformationRequestItemRule) {
  return {
    key: item.key,
    label: item.label,
    description: item.description ?? null,
    inputType: item.inputType,
    required: item.required,
    acceptedMimeTypes: item.acceptedMimeTypes,
    maxSizeBytes: item.maxSizeBytes ?? null,
    fileCategory: item.fileCategory ?? null,
    sortOrder: item.sortOrder,
  };
}

@Injectable()
export class InformationRequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly outbox: NotificationOutboxService,
  ) {}

  async createForAdmin(
    reference: string,
    dto: CreateInformationRequestDto,
    createdBy: string,
  ) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { id: true, reference: true, email: true, status: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    if (["NOT_SELECTED", "WITHDRAWN", "ARCHIVED"].includes(candidate.status))
      throw new ConflictException(
        "Une demande ne peut pas être créée pour un dossier clôturé",
      );
    const normalizedItems = itemRules(
      dto.items as unknown as Array<Record<string, unknown>>,
    );
    const requestDueAt = dueDate(dto.dueAt);
    const title = dto.title.trim();
    const explanation = dto.explanation.trim();
    const candidateMessage = dto.candidateMessage.trim();
    if (!title || !explanation || !candidateMessage)
      throw new BadRequestException(
        "Le titre et les explications sont obligatoires",
      );

    const request = await this.prisma.$transaction(async (tx) => {
      const created = await tx.informationRequest.create({
        data: {
          candidateId: candidate.id,
          title,
          explanation,
          candidateMessage,
          dueAt: requestDueAt,
          createdBy,
          items: {
            create: normalizedItems.map((item) => ({
              key: item.key,
              label: item.label,
              description: item.description,
              inputType: item.inputType,
              required: item.required,
              acceptedMimeTypes: item.acceptedMimeTypes,
              maxSizeBytes: item.maxSizeBytes,
              fileCategory: item.fileCategory,
              sortOrder: item.sortOrder,
            })),
          },
        },
        include: REQUEST_WITH_DETAILS,
      });
      await tx.informationRequestRevision.create({
        data: {
          requestId: created.id,
          version: 1,
          createdBy,
          snapshot: asJson({
            title,
            explanation,
            candidateMessage,
            dueAt: requestDueAt?.toISOString() ?? null,
            items: normalizedItems.map(publicItem),
          }),
        },
      });
      await this.outbox.enqueue(
        {
          idempotencyKey: `information-request:${created.id}:created`,
          eventType: "INFORMATION_REQUEST_CREATED",
          candidateId: candidate.id,
          recipient: candidate.email,
          templateKey: "information-request",
          payload: {
            candidateReference: candidate.reference,
            requestId: created.id,
            title,
            candidateMessage,
            dueAt: requestDueAt?.toISOString() ?? null,
          },
        },
        tx,
      );
      await tx.auditEvent.create({
        data: {
          candidateId: candidate.id,
          eventType: "INFORMATION_REQUEST_CREATED",
          metadata: {
            requestId: created.id,
            version: 1,
            itemCount: normalizedItems.length,
          },
        },
      });
      return created;
    });
    return this.serializeRequest(request, "admin");
  }

  async listForAdmin(reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    const requests = await this.prisma.informationRequest.findMany({
      where: { candidateId: candidate.id },
      include: REQUEST_WITH_DETAILS,
      orderBy: { createdAt: "desc" },
    });
    return Promise.all(
      requests.map((request) => this.expireAndSerialize(request, "admin")),
    );
  }

  async getForAdmin(reference: string, requestId: string) {
    const request = await this.findRequestForReference(reference, requestId);
    return this.expireAndSerialize(request, "admin");
  }

  async remindForAdmin(
    reference: string,
    requestId: string,
    sentBy: string,
    message?: string,
  ) {
    const request = await this.findRequestForReference(reference, requestId);
    await this.expireIfNeeded(request);
    if (!["OPEN", "RESPONDED"].includes(request.status))
      throw new ConflictException("Cette demande ne peut plus être relancée");
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: request.candidateId },
      select: { email: true, reference: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    const reminder = await this.prisma.$transaction(async (tx) => {
      const created = await tx.informationRequestReminder.create({
        data: {
          requestId: request.id,
          sentBy,
          recipient: candidate.email,
          message: message?.trim() || null,
          status: "PENDING",
        },
      });
      await this.outbox.enqueue(
        {
          idempotencyKey: `information-request:${request.id}:reminder:${created.id}`,
          eventType: "INFORMATION_REQUEST_REMINDER",
          candidateId: request.candidateId,
          recipient: candidate.email,
          templateKey: "information-reminder",
          payload: {
            candidateReference: candidate.reference,
            requestId: request.id,
            informationReminderId: created.id,
            title: request.title,
            candidateMessage: request.candidateMessage,
            dueAt: request.dueAt ? new Date(request.dueAt).toISOString() : null,
            reminderMessage: message?.trim() || null,
          },
        },
        tx,
      );
      await tx.auditEvent.create({
        data: {
          candidateId: request.candidateId,
          eventType: "INFORMATION_REQUEST_REMINDER_QUEUED",
          metadata: { requestId: request.id, reminderId: created.id },
        },
      });
      return created;
    });
    return reminder;
  }

  async closeForAdmin(
    reference: string,
    requestId: string,
    closedBy: string,
    reason: string,
  ) {
    const normalizedReason = reason.trim();
    if (!normalizedReason)
      throw new BadRequestException("Le motif de clôture est obligatoire");
    const request = await this.findRequestForReference(reference, requestId);
    if (request.status === "CLOSED")
      return this.serializeRequest(request, "admin");
    const closed = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.informationRequest.update({
        where: { id: request.id },
        data: { status: "CLOSED", closedBy, closedAt: new Date() },
        include: REQUEST_WITH_DETAILS,
      });
      await tx.auditEvent.create({
        data: {
          candidateId: request.candidateId,
          eventType: "INFORMATION_REQUEST_CLOSED",
          metadata: { requestId: request.id, reason: normalizedReason },
        },
      });
      return updated;
    });
    return this.serializeRequest(closed, "admin");
  }

  async listForCandidate(candidateId: string, reference: string) {
    const candidate = await this.ensureCandidate(candidateId, reference);
    const requests = await this.prisma.informationRequest.findMany({
      where: { candidateId: candidate.id },
      include: REQUEST_WITH_DETAILS,
      orderBy: { createdAt: "desc" },
    });
    return Promise.all(
      requests.map((request) => this.expireAndSerialize(request, "candidate")),
    );
  }

  async getForCandidate(
    candidateId: string,
    reference: string,
    requestId: string,
  ) {
    await this.ensureCandidate(candidateId, reference);
    const request = await this.findRequestForCandidate(candidateId, requestId);
    return this.expireAndSerialize(request, "candidate");
  }

  async saveDraft(
    candidateId: string,
    reference: string,
    requestId: string,
    dto: InformationResponseDto,
  ) {
    await this.ensureCandidate(candidateId, reference);
    const request = await this.findRequestForCandidate(candidateId, requestId);
    await this.ensureOpenForCandidate(request);
    const payload = await this.validatePayload(
      request,
      normalizePayload(dto),
      false,
      candidateId,
    );
    const existing = await this.prisma.informationResponse.findFirst({
      where: { requestId, candidateId, status: "DRAFT" },
    });
    const response = existing
      ? await this.prisma.informationResponse.update({
          where: { id: existing.id },
          data: { payload: asJson(payload) },
        })
      : await this.prisma.informationResponse.create({
          data: {
            requestId,
            candidateId,
            revision: await this.nextRevision(requestId),
            status: "DRAFT",
            payload: asJson(payload),
          },
        });
    await this.prisma.auditEvent.create({
      data: {
        candidateId,
        eventType: "INFORMATION_RESPONSE_DRAFT_SAVED",
        metadata: {
          requestId,
          responseId: response.id,
          revision: response.revision,
        },
      },
    });
    return this.serializeResponse(response);
  }

  async submitResponse(
    candidateId: string,
    reference: string,
    requestId: string,
    dto: InformationResponseDto,
  ) {
    await this.ensureCandidate(candidateId, reference);
    const request = await this.findRequestForCandidate(candidateId, requestId);
    const alreadySubmitted = await this.prisma.informationResponse.findFirst({
      where: { requestId, candidateId, status: "SUBMITTED" },
    });
    if (alreadySubmitted)
      throw new ConflictException(
        "Une réponse a déjà été soumise pour cette demande",
      );
    await this.ensureOpenForCandidate(request);
    const payload = await this.validatePayload(
      request,
      normalizePayload(dto),
      true,
      candidateId,
    );
    const draft = await this.prisma.informationResponse.findFirst({
      where: { requestId, candidateId, status: "DRAFT" },
    });
    const response = await this.prisma.$transaction(async (tx) => {
      const submitted = draft
        ? await tx.informationResponse.update({
            where: { id: draft.id },
            data: {
              payload: asJson(payload),
              status: "SUBMITTED",
              submittedAt: new Date(),
            },
          })
        : await tx.informationResponse.create({
            data: {
              requestId,
              candidateId,
              revision: await this.nextRevision(requestId),
              status: "SUBMITTED",
              payload: asJson(payload),
              submittedAt: new Date(),
            },
          });
      await tx.informationRequest.update({
        where: { id: request.id },
        data: { status: "RESPONDED" },
      });
      await tx.auditEvent.create({
        data: {
          candidateId,
          eventType: "INFORMATION_RESPONSE_SUBMITTED",
          metadata: {
            requestId,
            responseId: submitted.id,
            revision: submitted.revision,
          },
        },
      });
      return submitted;
    });
    return this.serializeResponse(response);
  }

  private async validatePayload(
    request: any,
    payload: ResponsePayload,
    requireComplete: boolean,
    candidateId: string,
  ): Promise<ResponsePayload> {
    const items = request.items as InformationRequestItemRule[];
    const ids = Object.values(payload.fileIds).flat();
    const candidateFiles = ids.length
      ? await this.prisma.candidateFile.findMany({
          where: {
            candidateId,
            informationRequestId: request.id,
            status: "AVAILABLE",
          },
          select: {
            id: true,
            informationItemKey: true,
            mimeType: true,
            sizeBytes: true,
          },
        })
      : [];
    const available = new Map(
      candidateFiles
        .filter((file: any) => ids.includes(file.id))
        .map((file: any) => [
          file.id,
          {
            itemKey: file.informationItemKey ?? "",
            mimeType: file.mimeType,
            sizeBytes: Number(file.sizeBytes ?? 0),
          },
        ]),
    );
    validateInformationResponse(items, {
      ...payload,
      requireComplete,
      availableFiles: ids.length ? available : undefined,
    });
    if (available.size !== ids.length)
      throw new BadRequestException(
        "Un fichier demandé est introuvable ou indisponible",
      );
    return payload;
  }

  private async ensureCandidate(candidateId: string, reference: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { id: true, reference: true },
    });
    if (!candidate || candidate.reference !== reference)
      throw new NotFoundException("Demande introuvable");
    return candidate;
  }

  private async findRequestForReference(reference: string, requestId: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { reference },
      select: { id: true },
    });
    if (!candidate) throw new NotFoundException("Candidature introuvable");
    const request = await this.prisma.informationRequest.findFirst({
      where: { id: requestId, candidateId: candidate.id },
      include: REQUEST_WITH_DETAILS,
    });
    if (!request) throw new NotFoundException("Demande introuvable");
    return request;
  }

  private async findRequestForCandidate(
    candidateId: string,
    requestId: string,
  ) {
    const request = await this.prisma.informationRequest.findFirst({
      where: { id: requestId, candidateId },
      include: REQUEST_WITH_DETAILS,
    });
    if (!request) throw new NotFoundException("Demande introuvable");
    return request;
  }

  private async ensureOpenForCandidate(request: any) {
    await this.expireIfNeeded(request);
    if (request.status === "EXPIRED")
      throw new ConflictException("Cette demande est expirée");
    if (request.status !== "OPEN")
      throw new ConflictException("Cette demande n’accepte plus de réponse");
  }

  private async expireIfNeeded(request: any) {
    if (
      ["OPEN", "RESPONDED"].includes(request.status) &&
      request.dueAt &&
      new Date(request.dueAt) <= new Date()
    ) {
      request.status = "EXPIRED";
      await this.prisma.informationRequest.update({
        where: { id: request.id },
        data: { status: "EXPIRED" },
      });
      await this.prisma.auditEvent.create({
        data: {
          candidateId: request.candidateId,
          eventType: "INFORMATION_REQUEST_EXPIRED",
          metadata: { requestId: request.id },
        },
      });
    }
  }

  private async expireAndSerialize(
    request: any,
    audience: "admin" | "candidate",
  ) {
    await this.expireIfNeeded(request);
    return this.serializeRequest(request, audience);
  }

  private async nextRevision(requestId: string): Promise<number> {
    const responses = await this.prisma.informationResponse.findMany({
      where: { requestId },
      select: { revision: true },
    });
    return (
      Math.max(
        0,
        ...responses.map((response: { revision: number }) => response.revision),
      ) + 1
    );
  }

  private serializeResponse(response: any) {
    return {
      id: response.id,
      revision: response.revision,
      status: response.status,
      ...parsePayload(response.payload),
      submittedAt: response.submittedAt,
      updatedAt: response.updatedAt,
    };
  }

  private serializeRequest(request: any, audience: "admin" | "candidate") {
    const latestResponse = request.responses?.[0];
    return {
      id: request.id,
      title: request.title,
      explanation: request.explanation,
      candidateMessage: request.candidateMessage,
      status: request.status,
      dueAt: request.dueAt,
      version: request.version,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
      items: (request.items ?? []).map((item: any) => publicItem(item)),
      response: latestResponse ? this.serializeResponse(latestResponse) : null,
      ...(audience === "admin"
        ? {
            createdBy: request.createdBy,
            closedBy: request.closedBy,
            closedAt: request.closedAt,
            reminders: (request.reminders ?? []).map((reminder: any) => ({
              id: reminder.id,
              status: reminder.status,
              message: reminder.message,
              sentAt: reminder.sentAt,
              deliveredAt: reminder.deliveredAt,
              errorMessage: reminder.errorMessage,
            })),
            responses: (request.responses ?? []).map((response: any) =>
              this.serializeResponse(response),
            ),
          }
        : {}),
    };
  }
}
