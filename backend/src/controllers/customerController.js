const prisma = require("../config/db");

// ==========================================
// GET ALL CUSTOMERS
// ==========================================

const getAllCustomers = async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: {
        createdAt: "desc",
      },

      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },

        tickets: {
          select: {
            id: true,
            ticketNumber: true,
            subject: true,
            status: true,
            priority: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get customers error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};

// ==========================================
// GET SINGLE CUSTOMER
// ==========================================

const getCustomerById = async (req, res) => {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const customer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },

      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },

        tickets: {
          orderBy: {
            createdAt: "desc",
          },
        },

        feedbacks: true,
      },
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    if (
      req.user.role === "CUSTOMER" &&
      customer.userId !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own customer profile",
      });
    }

    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    console.error("Get customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer",
    });
  }
};

// ==========================================
// CREATE CUSTOMER
// ==========================================

const createCustomer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      company,
      address,
      userId,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const existingCustomer = await prisma.customer.findUnique({
      where: {
        email,
      },
    });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: "Customer with this email already exists",
      });
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        email,
        phone,
        company,
        address,
        userId: userId ? Number(userId) : null,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Customer created successfully",
      customer,
    });
  } catch (error) {
    console.error("Create customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create customer",
    });
  }
};

// ==========================================
// UPDATE CUSTOMER
// ==========================================

const updateCustomer = async (req, res) => {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const existingCustomer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
    });

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const {
      name,
      email,
      phone,
      company,
      address,
    } = req.body;

    const updatedCustomer = await prisma.customer.update({
      where: {
        id: customerId,
      },

      data: {
        ...(name !== undefined && { name }),
        ...(email !== undefined && { email }),
        ...(phone !== undefined && { phone }),
        ...(company !== undefined && { company }),
        ...(address !== undefined && { address }),
      },
    });

    return res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer: updatedCustomer,
    });
  } catch (error) {
    console.error("Update customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update customer",
    });
  }
};

// ==========================================
// DELETE CUSTOMER
// ==========================================

// ==========================================
// DELETE CUSTOMER
// ==========================================

const deleteCustomer = async (req, res) => {
  try {
    const customerId = Number(req.params.id);

    if (!Number.isInteger(customerId) || customerId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
    }

    const existingCustomer = await prisma.customer.findUnique({
      where: {
        id: customerId,
      },
      include: {
        tickets: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!existingCustomer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Do not delete customers who have ticket history
    if (existingCustomer.tickets.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Customer cannot be deleted because this customer has ${existingCustomer.tickets.length} existing ticket(s).`,
      });
    }

    await prisma.customer.delete({
      where: {
        id: customerId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error) {
    console.error("Delete customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete customer",
    });
  }
};

// ==========================================
// GET LOGGED-IN CUSTOMER
// ==========================================

const getMyCustomer = async (req, res) => {
  try {
    // Make sure authentication middleware supplied the user
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "User authentication information not found",
      });
    }

    const userId = Number(req.user.id);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid logged-in user ID",
      });
    }

    console.log("GET /customers/me - Logged-in User ID:", userId);

    const customer = await prisma.customer.findUnique({
      where: {
        userId: userId,
      },
    });
    console.log("CUSTOMER FOUND:", customer);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer profile not found",
      });
    }

    console.log(
      "GET /customers/me - Customer ID:",
      customer.id
    );

    return res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    console.error("Get my customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customer profile",
    });
  }
};

// ==========================================
// EXPORT
// ==========================================

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getMyCustomer,
};