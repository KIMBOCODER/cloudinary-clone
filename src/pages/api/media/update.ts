import type { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";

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
    const { id, title } = req.body;

    const media = await prisma.media.update({
      where: { id },
      data: { title },
    });

    return res.status(200).json(media);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Update failed",
    });
  }
}