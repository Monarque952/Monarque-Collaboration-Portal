export function serializeCandidateFile<
  T extends { sizeBytes: bigint | number | null },
>(file: T): Omit<T, "sizeBytes"> & { sizeBytes: number } {
  return {
    ...file,
    sizeBytes: Number(file.sizeBytes ?? 0),
  };
}
