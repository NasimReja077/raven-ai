import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import { answerFromVault } from "../services/chat.service.js";

export const postChatMessage = asyncHandler(async (req, res) => {
  const result = await answerFromVault({
    user: req.user,
    question: req.body?.question,
    limit: req.body?.limit ?? 6,
  });

  return res.status(200).json(new ApiResponse(200, result, "Vault answer generated"));
});
