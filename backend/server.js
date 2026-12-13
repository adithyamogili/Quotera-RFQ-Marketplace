require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authenticateToken = require("./middleware/authMiddleware");
const authorizeRoles = require("./middleware/roleMiddleware");

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

// Render runs behind a trusted reverse proxy. Keep this limited to one hop.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Security headers.
app.use(helmet());


// Allow the production frontend, local development, and Quotera Vercel previews.
const allowedOrigins = [
  "http://localhost:3000",
  "https://quotera-rfq-marketplace.vercel.app",
];

const isAllowedVercelPreview = (origin) =>
  /^https:\/\/quotera-rfq-marketplace-[a-z0-9-]+-adithya-e2fb\.vercel\.app$/.test(
    origin
  );

app.use(cors({
  origin(origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      isAllowedVercelPreview(origin)
    ) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));


// Keep JSON request bodies small to reduce unnecessary memory usage.
app.use(express.json({ limit: "10kb" }));

// Shared limit for login and registration attempts.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts. Please try again in 15 minutes.",
  },
});

app.use("/api/auth", authLimiter);

/* =========================
   BASIC ROUTES
========================= */

app.get("/", (req, res) => {
  res.send("Quotera backend is running!");
});

app.get("/api/hello", (req, res) => {
  res.json({
    message: "Hello from Quotera backend",
  });
});

/* =========================
   TEST ROUTES
========================= */



/* =========================
   AUTH - REGISTER
========================= */

app.post("/api/auth/register", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Invalid request body" });
    }

    let { name, email, password, role } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof role !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email, password and role are required",
      });
    }

    // Normalize user input before validation and database lookup.
    name = name.trim();
    email = email.trim().toLowerCase();
    role = role.trim().toUpperCase();

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (name.length > 100 || email.length > 254) {
      return res.status(400).json({
        message: "Name or email is too long",
      });
    }

    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
      });
    }

    // Validate role
    if (!["BUYER", "SUPPLIER"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    // Validate password
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({
        message: "Password must be between 8 and 128 characters",
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Registration failed",
    });
  }
});

/* =========================
   AUTH - LOGIN
========================= */

app.post("/api/auth/login", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ message: "Invalid request body" });
    }

    let { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    email = email.trim().toLowerCase();

    if (!email || !password || password.length > 128) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Login failed",
    });
  }
});

/* =========================
   PROTECTED TEST ROUTE
========================= */

app.get("/api/protected", authenticateToken, (req, res) => {
  res.json({
    message: "You accessed a protected route!",
    user: req.user,
  });
});

/* =========================
   BUYER - MY RFQs
========================= */

app.get(
  "/api/rfqs/my",
  authenticateToken,
  authorizeRoles("BUYER"),
  async (req, res) => {
    try {
      const rfqs = await prisma.rFQ.findMany({
  where: {
    buyerId: req.user.userId,
  },
  orderBy: {
    createdAt: "desc",
  },
  include: {
    _count: {
      select: {
        quotations: true,
      },
    },
  },
});

      res.json({
        rfqs,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch RFQs",
      });
    }
  }
);

/* =========================
   SUPPLIER - AVAILABLE RFQs
========================= */

app.get(
  "/api/rfqs",
  authenticateToken,
  authorizeRoles("SUPPLIER"),
  async (req, res) => {
    try {
      const rfqs = await prisma.rFQ.findMany({
        where: {
          status: "OPEN",
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      res.json({
        rfqs,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch available RFQs",
      });
    }
  }
);

/* =========================
   BUYER - GET SINGLE RFQ
========================= */

app.get(
  "/api/rfqs/:id",
  authenticateToken,
  authorizeRoles("BUYER"),
  async (req, res) => {
    try {
      const rfqId = Number(req.params.id);

      if (!Number.isInteger(rfqId) || rfqId <= 0) {
        return res.status(400).json({
          message: "Invalid RFQ ID",
        });
      }

      const rfq = await prisma.rFQ.findFirst({
        where: {
          id: rfqId,
          buyerId: req.user.userId,
        },
      });

      if (!rfq) {
        return res.status(404).json({
          message: "RFQ not found",
        });
      }

      res.json({
        rfq,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch RFQ",
      });
    }
  }
);

/* =========================
   SUPPLIER - MY QUOTATIONS
========================= */

app.get(
  "/api/quotations/my",
  authenticateToken,
  authorizeRoles("SUPPLIER"),
  async (req, res) => {
    try {
      const quotations = await prisma.quotation.findMany({
        where: {
          supplierId: req.user.userId,
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          rfq: {
            select: {
              id: true,
              product: true,
              location: true,
              deadline: true,
              status: true,
            },
          },
        },
      });

      res.json({
        quotations,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch quotations",
      });
    }
  }
);

/* =========================
   BUYER - VIEW QUOTATIONS
========================= */

app.get(
  "/api/rfqs/:id/quotations",
  authenticateToken,
  authorizeRoles("BUYER"),
  async (req, res) => {
    try {
      const rfqId = Number(req.params.id);

      if (!Number.isInteger(rfqId) || rfqId <= 0) {
        return res.status(400).json({
          message: "Invalid RFQ ID",
        });
      }

      const rfq = await prisma.rFQ.findFirst({
        where: {
          id: rfqId,
          buyerId: req.user.userId,
        },
      });

      if (!rfq) {
        return res.status(404).json({
          message: "RFQ not found",
        });
      }

      const quotations = await prisma.quotation.findMany({
        where: {
          rfqId,
        },
        orderBy: {
          createdAt: "desc",
        },
        include: {
          supplier: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      res.json({
        quotations,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch quotations",
      });
    }
  }
);

/* =========================
   SUPPLIER - SUBMIT QUOTATION
========================= */

app.post(
  "/api/rfqs/:id/quotations",
  authenticateToken,
  authorizeRoles("SUPPLIER"),
  async (req, res) => {
    try {
      const rfqId = Number(req.params.id);

      const {
        price,
        deliveryTime,
        message,
      } = req.body;

      if (!Number.isInteger(rfqId) || rfqId <= 0) {
        return res.status(400).json({
          message: "Invalid RFQ ID",
        });
      }

      if (message !== undefined && message !== null && typeof message !== "string") {
        return res.status(400).json({
          message: "Quotation message must be text",
        });
      }

      if (typeof message === "string" && message.length > 2000) {
        return res.status(400).json({
          message: "Quotation message must be 2000 characters or fewer",
        });
      }

      const priceNumber = Number(price);
      const deliveryTimeNumber = Number(deliveryTime);

      if (
        !Number.isFinite(priceNumber) ||
        priceNumber <= 0 ||
        priceNumber > 1000000000000 ||
        !Number.isInteger(deliveryTimeNumber) ||
        deliveryTimeNumber <= 0 ||
        deliveryTimeNumber > 3650
      ) {
        return res.status(400).json({
          message:
            "Price and delivery time must be valid positive values",
        });
      }

      const rfq = await prisma.rFQ.findUnique({
        where: {
          id: rfqId,
        },
      });

      if (!rfq) {
        return res.status(404).json({
          message: "RFQ not found",
        });
      }

      if (rfq.status !== "OPEN") {
        return res.status(400).json({
          message: "This RFQ is closed",
        });
      }

      const quotation = await prisma.quotation.create({
        data: {
          rfqId,
          supplierId: req.user.userId,
          price: priceNumber,
          deliveryTime: deliveryTimeNumber,
          message: message?.trim() || null,
        },
      });

      res.status(201).json({
        message: "Quotation submitted successfully",
        quotation,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to submit quotation",
      });
    }
  }
);

/* =========================
   BUYER - CREATE RFQ
========================= */

app.post(
  "/api/rfqs",
  authenticateToken,
  authorizeRoles("BUYER"),
  async (req, res) => {
    try {
      const {
        product,
        description,
        quantity,
        location,
        deadline,
      } = req.body;

      if (
        typeof product !== "string" ||
        typeof description !== "string" ||
        typeof location !== "string" ||
        !quantity ||
        !deadline
      ) {
        return res.status(400).json({
          message: "All RFQ fields are required and must have valid types",
        });
      }

      const cleanProduct = product.trim();
      const cleanDescription = description.trim();
      const cleanLocation = location.trim();

      if (
        !cleanProduct ||
        !cleanDescription ||
        !cleanLocation ||
        cleanProduct.length > 150 ||
        cleanDescription.length > 5000 ||
        cleanLocation.length > 150
      ) {
        return res.status(400).json({
          message: "Please provide valid RFQ text fields within the allowed lengths",
        });
      }

      const quantityNumber = Number(quantity);

      if (
        !Number.isInteger(quantityNumber) ||
        quantityNumber <= 0
      ) {
        return res.status(400).json({
          message: "Quantity must be a positive whole number",
        });
      }

      const deadlineDate = new Date(deadline);

      if (Number.isNaN(deadlineDate.getTime())) {
        return res.status(400).json({
          message: "Invalid deadline",
        });
      }

      if (deadlineDate <= new Date()) {
        return res.status(400).json({
          message: "Deadline must be in the future",
        });
      }

      const rfq = await prisma.rFQ.create({
        data: {
          buyerId: req.user.userId,
          product: cleanProduct,
          description: cleanDescription,
          quantity: quantityNumber,
          location: cleanLocation,
          deadline: deadlineDate,
        },
      });

      res.status(201).json({
        message: "RFQ created successfully",
        rfq,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to create RFQ",
      });
    }
  }
);

/* =========================
   BUYER - EDIT RFQ
========================= */

app.patch(
  "/api/rfqs/:id",
  authenticateToken,
  authorizeRoles("BUYER"),
  async (req, res) => {
    try {
      const rfqId = Number(req.params.id);

      const {
        product,
        description,
        quantity,
        location,
        deadline,
      } = req.body;

      if (!Number.isInteger(rfqId) || rfqId <= 0) {
        return res.status(400).json({
          message: "Invalid RFQ ID",
        });
      }

      if (
        typeof product !== "string" ||
        typeof description !== "string" ||
        typeof location !== "string" ||
        !quantity ||
        !deadline
      ) {
        return res.status(400).json({
          message: "All RFQ fields are required and must have valid types",
        });
      }

      const cleanProduct = product.trim();
      const cleanDescription = description.trim();
      const cleanLocation = location.trim();

      if (
        !cleanProduct ||
        !cleanDescription ||
        !cleanLocation ||
        cleanProduct.length > 150 ||
        cleanDescription.length > 5000 ||
        cleanLocation.length > 150
      ) {
        return res.status(400).json({
          message: "Please provide valid RFQ text fields within the allowed lengths",
        });
      }

      const quantityNumber = Number(quantity);

      if (
        !Number.isInteger(quantityNumber) ||
        quantityNumber <= 0
      ) {
        return res.status(400).json({
          message: "Quantity must be a positive whole number",
        });
      }

      const deadlineDate = new Date(deadline);

      if (Number.isNaN(deadlineDate.getTime())) {
        return res.status(400).json({
          message: "Invalid deadline",
        });
      }

      if (deadlineDate <= new Date()) {
        return res.status(400).json({
          message: "Deadline must be in the future",
        });
      }

      const existingRFQ = await prisma.rFQ.findFirst({
        where: {
          id: rfqId,
          buyerId: req.user.userId,
        },
      });

      if (!existingRFQ) {
        return res.status(404).json({
          message: "RFQ not found",
        });
      }

      const updatedRFQ = await prisma.rFQ.update({
        where: {
          id: rfqId,
        },
        data: {
          product: cleanProduct,
          description: cleanDescription,
          quantity: quantityNumber,
          location: cleanLocation,
          deadline: deadlineDate,
        },
      });

      res.json({
        message: "RFQ updated successfully",
        rfq: updatedRFQ,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to update RFQ",
      });
    }
  }
);

/* =========================
   BUYER - DELETE RFQ
========================= */

app.delete(
  "/api/rfqs/:id",
  authenticateToken,
  authorizeRoles("BUYER"),
  async (req, res) => {
    try {
      const rfqId = Number(req.params.id);

      if (!Number.isInteger(rfqId) || rfqId <= 0) {
        return res.status(400).json({
          message: "Invalid RFQ ID",
        });
      }

      const existingRFQ = await prisma.rFQ.findFirst({
        where: {
          id: rfqId,
          buyerId: req.user.userId,
        },
      });

      if (!existingRFQ) {
        return res.status(404).json({
          message: "RFQ not found",
        });
      }

      await prisma.$transaction([
        prisma.quotation.deleteMany({
          where: {
            rfqId,
          },
        }),

        prisma.rFQ.delete({
          where: {
            id: rfqId,
          },
        }),
      ]);

      res.json({
        message: "RFQ deleted successfully",
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to delete RFQ",
      });
    }
  }
);

/* =========================
   BUYER AUTHORIZATION TEST
========================= */

app.get(
  "/api/buyer-test",
  authenticateToken,
  authorizeRoles("BUYER"),
  (req, res) => {
    res.json({
      message: "Buyer authorization successful!",
      user: req.user,
    });
  }
);

/* =========================
   SUPPLIER - GET SINGLE RFQ
========================= */

app.get(
  "/api/supplier/rfqs/:id",
  authenticateToken,
  authorizeRoles("SUPPLIER"),
  async (req, res) => {
    try {
      const rfqId = Number(req.params.id);

      if (!Number.isInteger(rfqId) || rfqId <= 0) {
        return res.status(400).json({
          message: "Invalid RFQ ID",
        });
      }

      const rfq = await prisma.rFQ.findUnique({
        where: {
          id: rfqId,
        },
        include: {
          buyer: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (!rfq) {
        return res.status(404).json({
          message: "RFQ not found",
        });
      }

      res.json({
        rfq,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message: "Failed to fetch RFQ",
      });
    }
  }
);

/* =========================
   START SERVER
========================= */

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Add it to the backend environment before starting the server.");
  process.exit(1);
}

// Return consistent JSON for unknown routes.
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Centralized handling for malformed JSON, oversized bodies, and unexpected errors.
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      message: "Invalid JSON request body",
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      message: "Request body is too large",
    });
  }

  if (error.message === "Origin not allowed by CORS") {
    return res.status(403).json({
      message: "Origin not allowed",
    });
  }

  console.error("Unhandled server error:", error);
  return res.status(500).json({
    message: "Internal server error",
  });
});

const server = app.listen(PORT, () => {
  console.log(`Quotera backend running on port ${PORT}`);
});

// Gracefully close database connections when the process is stopped.
async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));