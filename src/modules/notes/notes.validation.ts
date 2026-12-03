import { z } from "zod";

const notesB2KeySchema = z
    .string()
    .min(1, "notesFileName is required")
    .refine(
        (name) =>
            name.startsWith("notes/") &&
            name.length > "notes/".length &&
            !name.split("/").includes(".."),
        "Invalid notesFileName"
    );

const baseNotesSchema = z.object({

    title: z.string().min(3, "Title is required"),

    description: z.string().optional(),

    notesFileId: z.string().min(1, "notesFileId is required").optional(),

    notesFileName: notesB2KeySchema.optional()

});

const validateB2FilePair = (
    data: { notesFileId?: string; notesFileName?: string },
    ctx: z.RefinementCtx
) => {
    const hasFileId = Boolean(data.notesFileId);
    const hasFileName = Boolean(data.notesFileName);

    if (hasFileId !== hasFileName) {
        ctx.addIssue({
            code: "custom",
            message: "notesFileId and notesFileName must both be provided together",
            path: [hasFileId ? "notesFileName" : "notesFileId"]
        });
    }
};

export const createNotesSchema = baseNotesSchema.superRefine(validateB2FilePair);

export const updateNotesSchema = baseNotesSchema
    .partial()
    .extend({
        isActive: z.boolean().optional()
    })
    .superRefine(validateB2FilePair);

export const notesUploadUrlSchema = z.object({

    fileName: z
        .string()
        .min(1, "fileName is required")
        .refine((name) => /\.pdf$/i.test(name), "Only .pdf files are supported"),

    contentType: z.literal("application/pdf").optional()

});
