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
  const form = formidable({
    multiples: false,
  });

  return new Promise<any>((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) {
        reject(err);
        return;
      }

      console.log("FILES:", files);

      const file = Array.isArray(files.file)
        ? files.file[0]
        : files.file;

      resolve(file);
    });
  });
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {
    const file = await parseForm(req);

    console.log("PARSED FILE:", file);

    if (!file || !file.filepath) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

    // upload to cloudinary
    const result = await cloudinary.uploader.upload(
      file.filepath,
      {
        folder: "gumlet-clone",
        resource_type: "auto",
      }
    );

    // save to database
    const media = await prisma.media.create({
      data: {
        title: file.originalFilename || "Untitled",
        type: result.resource_type,
        url: result.secure_url,
        publicId: result.public_id,
        thumbnail: result.secure_url,
      },
    });

    // cleanup temp file
    fs.unlinkSync(file.filepath);

    return res.status(200).json(media);

  } catch (error) {
    console.error("UPLOAD ERROR:", error);

    return res.status(500).json({
      message: "Upload failed",
    });
  }
}