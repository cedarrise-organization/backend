import { successResponse } from "../../../utils/responseHandler.js";
import { sendEmail } from "../../../utils/sendEmail.util.js";
import { Request, Response, NextFunction } from "express";
import logger from "../../../configs/logger.config.js";
import ejs from "ejs";
import { env } from "../../../configs/env.config.js";

export const sendFeedbackMailController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { email, feedback } = req.body;
  let content = await ejs.renderFile(
    process.cwd() + "/src/views/emails/feedback.ejs",
    { feedback },
    { async: true },
  );

  try {
    const info = await sendEmail(
      env.CEDAR_EMAIL,
      `Feedback submitted by ${email}`,
      content,
    );

    if (!info) {
      return res.status(500).json({
        status: false,
        error: {
          code: 500,
          message: "Feedback email not sent.",
        },
      });
    }

    logger.info("Feedback email sent successully", {
      sender: email,
      // correlationId
    });

    return successResponse(res, 200, "Feedback email sent successully", null, {
      correlationId: (req as any).correlationId,
    });
  } catch (err) {
    next(err);
  }
};
