import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { google, drive_v3 } from "googleapis";
import { Readable } from "node:stream";

export interface CandidateFileUpload {
  candidateId: string;
  fileName: string;
  mimeType: string;
  content: Buffer;
}

export interface StoredCandidateFile {
  driveFileId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface DownloadedCandidateFile {
  stream: NodeJS.ReadableStream;
  mimeType: string;
  fileName: string;
}

@Injectable()
export class GoogleDriveStorage {
  constructor(private readonly config: ConfigService) {}

  async uploadCandidateFile(
    input: CandidateFileUpload,
  ): Promise<StoredCandidateFile> {
    const folderId = this.config.get<string>(
      "GOOGLE_DRIVE_CANDIDATE_FILES_FOLDER_ID",
    );
    if (!folderId) {
      throw new Error(
        "GOOGLE_DRIVE_CANDIDATE_FILES_FOLDER_ID is not configured",
      );
    }

    const drive = this.createDriveClient();
    const response = await drive.files.create({
      requestBody: {
        name: `${input.candidateId}__${this.sanitizeFileName(input.fileName)}`,
        parents: [folderId],
      },
      media: {
        mimeType: input.mimeType,
        body: Readable.from(input.content),
      },
      fields: "id,name,mimeType,size",
    });

    const file = response.data;
    if (!file.id || !file.name || !file.mimeType) {
      throw new Error("Google Drive returned incomplete file metadata");
    }

    return {
      driveFileId: file.id,
      fileName: file.name,
      mimeType: file.mimeType,
      sizeBytes: Number(file.size ?? input.content.byteLength),
    };
  }

  async downloadCandidateFile(
    driveFileId: string,
  ): Promise<DownloadedCandidateFile> {
    const drive = this.createDriveClient();
    const metadata = await drive.files.get({
      fileId: driveFileId,
      fields: "name,mimeType",
    });
    const response = await drive.files.get(
      { fileId: driveFileId, alt: "media" },
      { responseType: "stream" },
    );
    if (!metadata.data.name || !metadata.data.mimeType || !response.data) {
      throw new Error("Google Drive returned incomplete download metadata");
    }
    return {
      stream: response.data,
      mimeType: metadata.data.mimeType,
      fileName: metadata.data.name,
    };
  }

  async deleteCandidateFile(driveFileId: string): Promise<void> {
    await this.createDriveClient().files.delete({ fileId: driveFileId });
  }

  private createDriveClient(): drive_v3.Drive {
    const clientId = this.config.get<string>("GOOGLE_CLIENT_ID");
    const clientSecret = this.config.get<string>("GOOGLE_CLIENT_SECRET");
    const redirectUri = this.config.get<string>("GOOGLE_REDIRECT_URI");
    const refreshToken = this.config.get<string>("GOOGLE_REFRESH_TOKEN");
    if (!clientId || !clientSecret || !redirectUri || !refreshToken) {
      throw new Error(
        "Google Drive OAuth credentials are not fully configured",
      );
    }

    const auth = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    auth.setCredentials({ refresh_token: refreshToken });
    return google.drive({ version: "v3", auth });
  }

  private sanitizeFileName(fileName: string): string {
    const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180);
    return sanitized || "candidate-file";
  }
}
