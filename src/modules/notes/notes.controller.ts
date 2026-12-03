import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { successResponse } from "../../utils/response";
import { AppError } from "../../utils/errors/AppError";
import { resolveIsActive } from "../../utils/resolveIsActive";
import { createNotesSchema, notesUploadUrlSchema, updateNotesSchema } from "./notes.validation";
import { UpdateNotesDto } from "./notes.types";
import { uploadFileToB2 } from "../../utils/b2";
import {
    createNotesService,
    deleteNotesService,
    getNotesByIdService,
    getNotesListService,
    permanentDeleteNotesService,
    requestNotesUploadUrlService,
    updateNotesService
} from "./notes.service";

export const requestNotesUploadUrl = asyncHandler(async (req: Request, res: Response) => {

    const payload = notesUploadUrlSchema.parse(req.body ?? {});

    const data = await requestNotesUploadUrlService(payload);

    return successResponse(
        res,
        "Notes upload URL generated successfully",
        data
    );

});

export const createNotes = asyncHandler(async (req: Request, res: Response) => {

    const payload = createNotesSchema.parse(req.body ?? {});

    let notesFileId = payload.notesFileId;
    let notesFileName = payload.notesFileName;

    if (req.file) {
        const uploaded = await uploadFileToB2(req.file, "notes");
        notesFileId = uploaded.fileId;
        notesFileName = uploaded.fileName;
    }

    if (!notesFileId || !notesFileName) {
        throw new AppError("Notes file is required", 400);
    }

    const notes = await createNotesService({
        title: payload.title,
        description: payload.description,
        notesFileId,
        notesFileName
    });

    return successResponse(res, "Notes Created Successfully", notes, 201);

});

export const getNotesList = asyncHandler(async (req: Request, res: Response) => {

    const data = await getNotesListService({

        page: req.query.page ? Number(req.query.page) : 1,

        limit: req.query.limit ? Number(req.query.limit) : 10,

        search: req.query.search as string,

        isActive: resolveIsActive(req.query.isActive)

    });

    return successResponse(res, "Notes fetched successfully", data);

});

export const getNotesById = asyncHandler(async (req: Request, res: Response) => {

    const notes = await getNotesByIdService(req.params.id as string);

    return successResponse(res, "Notes fetched successfully", notes);

});

export const updateNotes = asyncHandler(async (req: Request, res: Response) => {

    const payload = updateNotesSchema.parse(req.body ?? {});

    const data: UpdateNotesDto = { ...payload };

    if (req.file) {

        const uploaded = await uploadFileToB2(req.file, "notes");

        data.notesFileId = uploaded.fileId;
        data.notesFileName = uploaded.fileName;
        // Clear any legacy Cloudinary URL so enrichNotes always prefers the
        // fresh B2-signed one once a note has a real B2 file.
        data.notesUrl = null;

    } else if (payload.notesFileId && payload.notesFileName) {

        // Clear any legacy URL when replacing the file via direct B2 upload.
        data.notesUrl = null;

    }

    const notes = await updateNotesService(req.params.id as string, data);

    return successResponse(res, "Notes Updated Successfully", notes);

});

export const deleteNotes = asyncHandler(async (req: Request, res: Response) => {

    const notes = await deleteNotesService(req.params.id as string);

    return successResponse(res, "Notes Deactivated Successfully", notes);

});

export const permanentDeleteNotes = asyncHandler(async (req: Request, res: Response) => {

    const result = await permanentDeleteNotesService(req.params.id as string);

    return successResponse(res, "Notes Permanently Deleted", result);

});
