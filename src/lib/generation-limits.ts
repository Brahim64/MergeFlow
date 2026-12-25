export const GUEST_RECORD_LIMIT = 3;
export const MAX_CSV_BYTES = 5_000_000;
export const MAX_PDF_BYTES = 15_000_000;
// Allow space for field mappings and multipart boundaries.
export const MAX_REQUEST_BYTES = MAX_CSV_BYTES + MAX_PDF_BYTES + 256_000;
