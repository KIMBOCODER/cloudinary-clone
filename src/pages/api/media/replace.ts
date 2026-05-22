import type { NextApiRequest, NextApiResponse } from "next";
import formidable from "formidable";
import fs from "fs";

import cloudinary from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

export const config = {
  api: {
    bodyParser: false,
  },
};

const parseForm = async (req: NextApiRequest) => {
  const form = formidable({ multiples: false });

  return new Promise<any>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);

      resolve({
        fields,
        files,
      });
    });
  });
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "PUT") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {

    // PARSE FORM
    const { fields, files } = await parseForm(req);

    const id = Array.isArray(fields.id)
      ? fields.id[0]
      : fields.id;

    const title = Array.isArray(fields.title)
      ? fields.title[0]
      : fields.title;

    const file = Array.isArray(files.file)
      ? files.file[0]
      : files.file;

    // FIND EXISTING MEDIA
    const existingMedia = await prisma.media.findUnique({
      where: { id },
    });

    if (!existingMedia) {
      return res.status(404).json({
        message: "Media not found",
      });
    }

    let updatedUrl = existingMedia.url;
    let updatedPublicId = existingMedia.publicId;
    let updatedType = existingMedia.type;

    // IF NEW FILE EXISTS
    if (file) {

      // UPLOAD NEW FILE
      const uploadResult = await cloudinary.uploader.upload(
        file.filepath,
        {
          folder: "gumlet-clone",
          resource_type: "auto",
        }
      );

      updatedUrl = uploadResult.secure_url;
      updatedPublicId = uploadResult.public_id;

      updatedType = uploadResult.resource_type === "video"
        ? "video"
        : "image";

      // DELETE OLD CLOUDINARY ASSET
      if (existingMedia.publicId) {

        await cloudinary.uploader.destroy(
          existingMedia.publicId,
          {
            resource_type:
              existingMedia.type === "video"
                ? "video"
                : "image",
          }
        );
      }

      // REMOVE TEMP FILE
      fs.unlinkSync(file.filepath);
    }

    // UPDATE DB
    const updatedMedia = await prisma.media.update({
      where: { id },

      data: {
        title,
        url: updatedUrl,
        publicId: updatedPublicId,
        type: updatedType,
      },
    });

    return res.status(200).json(updatedMedia);

  } catch (error) {

    console.error(error);

    return res.status(500).json({
      message: "Replace failed",
    });
  }
}