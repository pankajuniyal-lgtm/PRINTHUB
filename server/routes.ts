import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import { promises as fs } from "fs";

const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Ensure uploads directory exists
  try {
    await fs.mkdir("uploads", { recursive: true });
  } catch (error) {
    // Directory already exists
  }

  app.post("/api/orders", upload.array("files"), async (req, res) => {
    try {
      const {
        apartmentComplex,
        tower,
        flatNumber,
        printingType,
        pricePerPage,
        quantity,
        phoneNumber,
        paymentMethod,
        specialInstructions,
      } = req.body;

      const files = req.files as Express.Multer.File[];

      if (!files || files.length === 0) {
        return res.status(400).send("No files uploaded");
      }

      // Calculate total price (simplified - in production, you'd count actual pages)
      const totalPages = files.length;
      const totalPrice = totalPages * parseInt(pricePerPage) * parseInt(quantity);

      // Prepare WhatsApp message
      let message = `*PrintHub Order Request*\n\n`;
      message += `*Delivery Address:*\n`;
      message += `Apartment: ${apartmentComplex}\n`;
      message += `Tower: ${tower}\n`;
      message += `Flat: ${flatNumber}\n\n`;
      message += `*Printing Option:*\n`;
      message += `${printingType} - ₹${pricePerPage}/page\n\n`;
      message += `*Order Details:*\n`;
      message += `Files: ${files.map(f => f.originalname).join(", ")}\n`;
      message += `Quantity: ${quantity} set(s)\n`;
      message += `Estimated Total: ₹${totalPrice}\n\n`;
      message += `*Contact:*\n`;
      message += `Phone: ${phoneNumber}\n`;
      message += `Payment: ${paymentMethod}\n`;

      if (specialInstructions) {
        message += `\n*Special Instructions:*\n${specialInstructions}`;
      }

      message += `\n\n_Files uploaded: ${files.length} file(s)_`;

      // Encode message for URL
      const encodedMessage = encodeURIComponent(message);

      // WhatsApp number
      const whatsappNumber = "917579777407";
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

      // In a production app, you would:
      // 1. Upload files to cloud storage (S3, Cloudinary, etc.)
      // 2. Include download links in the WhatsApp message
      // 3. Use Twilio WhatsApp API to send files directly
      // 4. Store order in database

      // Clean up uploaded files after processing
      // In production, you'd keep them until order is complete
      setTimeout(async () => {
        for (const file of files) {
          try {
            await fs.unlink(file.path);
          } catch (error) {
            console.error("Error deleting file:", error);
          }
        }
      }, 5000);

      res.json({
        success: true,
        whatsappUrl,
        orderDetails: {
          apartmentComplex,
          tower,
          flatNumber,
          printingType,
          files: files.map(f => ({ name: f.originalname, size: f.size })),
          quantity,
          totalPrice,
        },
      });
    } catch (error) {
      console.error("Order processing error:", error);
      res.status(500).send("Failed to process order");
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
