import { badRequest } from '../../utils/errors.js';

export function createPaymentController(service) {
  return {
    async uploadProof(request, reply) {
      if (!request.isMultipart()) throw badRequest('Gunakan format multipart/form-data untuk mengunggah bukti pembayaran.');

      const fields = {};
      let file = null;
      for await (const part of request.parts()) {
        if (part.type === 'file') {
          if (file) {
            part.file.resume();
            throw badRequest('Hanya satu file bukti pembayaran yang diperbolehkan.');
          }
          // Baca stream segera di dalam loop agar multipart parser tidak hang
          const chunks = [];
          for await (const chunk of part.file) chunks.push(chunk);
          const buf = Buffer.concat(chunks);
          file = {
            mimetype: part.mimetype,
            filename: part.filename,
            file: { truncated: part.file.truncated },
            toBuffer: async () => buf,
          };
        } else {
          fields[part.fieldname] = part.value;
        }
      }

      const result = await service.uploadProof({ fields, file });
      return reply.code(201).send({ data: result });
    },
  };
}
