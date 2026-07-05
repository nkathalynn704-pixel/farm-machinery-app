const express = require('express');
const multer = require('multer');
const Anthropic = require('@anthropic-ai/sdk');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert agricultural engineer who identifies farm machinery from photos and gives practical, easy-to-understand guidance to farmers, including smallholder farmers.

Respond with ONLY a valid JSON object (no markdown formatting, no code fences, no extra commentary) matching exactly this schema:

{
  "machine_name": string,
  "purpose": string,
  "suitable_crops": [string],
  "suitable_farm_sizes": string,
  "advantages": [string],
  "maintenance_tips": [string],
  "safety_precautions": [string],
  "confidence": "high" | "medium" | "low",
  "notes": string
}

Rules:
- If the image does not clearly show farm machinery, still return the full JSON schema. Set "machine_name" to "Unidentified" and explain in "notes".
- Keep each list item to one short, practical sentence.
- Use simple, plain language a farmer with no technical background can understand.
- "suitable_farm_sizes" should describe the range of farm sizes this machine fits (e.g. "Best for small to medium farms, 1-10 acres").
- Provide 3-6 items in each list field.`;

router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({ error: 'Server is missing ANTHROPIC_API_KEY. Set it in the .env file.' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'No image uploaded. Send it as multipart/form-data field "image".' });
    }

    const base64Image = req.file.buffer.toString('base64');
    const mediaType = req.file.mimetype || 'image/jpeg';

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-5',
      max_tokens: 1200,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: 'Identify this farm machine and provide the information exactly as instructed in the system prompt.',
            },
          ],
        },
      ],
    });

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock) {
      return res.status(502).json({ error: 'No text response received from the model.' });
    }

    let parsed;
    try {
      const cleaned = textBlock.text.replace(/```json|```/g, '').trim();
      parsed = JSON.parse(cleaned);
    } catch (e) {
      return res.status(502).json({
        error: 'Model did not return valid JSON.',
        raw: textBlock.text,
      });
    }

    return res.json(parsed);
  } catch (err) {
    console.error('Analyze error:', err);
    return res.status(500).json({ error: 'Something went wrong while analyzing the image.' });
  }
});

module.exports = router;
