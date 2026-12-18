require("dotenv").config();

const bcrypt = require("bcryptjs");
const prisma = require("./src/config/db");

async function createOrUpdateAgent() {
  try {
    const email = "chiran@gmail.com";

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      const hashedPassword = await bcrypt.hash(
        "Chiran@123",
        12
      );

      const agent = await prisma.user.update({
        where: { email },
        data: {
          name: "Chiran",
          password: hashedPassword,
          phone: null,
          role: "SUPPORT_AGENT",
          isActive: true,
        },
      });

      console.log("Existing user updated to Support Agent!");
      console.log({
        id: agent.id,
        name: agent.name,
        email: agent.email,
        role: agent.role,
      });

      return;
    }

    const hashedPassword = await bcrypt.hash(
      "Chiran@123",
      12
    );

    const agent = await prisma.user.create({
      data: {
        name: "Chiran",
        email,
        password: hashedPassword,
        phone: null,
        role: "SUPPORT_AGENT",
        isActive: true,
      },
    });

    console.log("Support Agent created successfully!");
    console.log({
      id: agent.id,
      name: agent.name,
      email: agent.email,
      role: agent.role,
    });
  } catch (error) {
    console.error("Error creating/updating agent:");
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

createOrUpdateAgent();