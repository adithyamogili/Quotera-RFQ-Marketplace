require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const authenticateToken = require("./middleware/authMiddleware");
const authorizeRoles = require("./middleware/roleMiddleware");

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://quotera-rfq-marketplace.vercel.app"
  ]
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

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

app.post("/api/test", (req, res) => {
  console.log(req.body);

  res.json({
    message: "Data received successfully",
    data: req.body,
  });
});

app.get("/api/test-db", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    res.json({
      message: "Database connection works!",
      users,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

/* =========================
   AUTH - REGISTER
========================= */

app.post("/api/auth/register", async (req, res) => {
  try {
    let { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Clean input
    name = name.trim();
    email = email.trim().toLowerCase();
    role = role.toUpperCase();

    // Validate role
    if (!["BUYER", "SUPPLIER"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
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
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    email = email.trim().toLowerCase();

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

      const priceNumber = Number(price);
      const deliveryTimeNumber = Number(deliveryTime);

      if (
        !Number.isFinite(priceNumber) ||
        priceNumber <= 0 ||
        !Number.isInteger(deliveryTimeNumber) ||
        deliveryTimeNumber <= 0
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
        !product ||
        !description ||
        !quantity ||
        !location ||
        !deadline
      ) {
        return res.status(400).json({
          message: "All RFQ fields are required",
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
          product: product.trim(),
          description: description.trim(),
          quantity: quantityNumber,
          location: location.trim(),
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
        !product ||
        !description ||
        !quantity ||
        !location ||
        !deadline
      ) {
        return res.status(400).json({
          message: "All RFQ fields are required",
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
          product: product.trim(),
          description: description.trim(),
          quantity: quantityNumber,
          location: location.trim(),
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

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});