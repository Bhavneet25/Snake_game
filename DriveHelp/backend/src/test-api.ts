import WebSocket from "ws";

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://localhost:${PORT}/api`;
const WS_URL = `ws://localhost:${PORT}`;

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  cyan: "\x1b[36m",
  bright: "\x1b[1m",
};

function logSuccess(message: string) {
  console.log(`${colors.green}✔ PASS: ${message}${colors.reset}`);
}

function logFailure(message: string, error?: any) {
  console.error(`${colors.red}✘ FAIL: ${message}${colors.reset}`);
  if (error) {
    console.error(error);
  }
}

function logSection(title: string) {
  console.log(`\n${colors.cyan}${colors.bright}=== ${title} ===${colors.reset}`);
}

async function runTests() {
  logSection("Starting Backend API Verification Tests");

  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = "password123";
  let authToken = "";
  let userId = "";
  let companyId = "";

  // 1. Register User
  try {
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "API Test User",
        email: testEmail,
        password: testPassword,
        branch: "Computer Science",
        year: 2026,
      }),
    });

    const data = await registerRes.json() as any;
    if (registerRes.status === 201 && data.token) {
      logSuccess("User Registration Endpoint");
      userId = data.id;
    } else {
      throw new Error(`Status ${registerRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("User Registration Endpoint", error);
    process.exit(1);
  }

  // 2. Login User
  try {
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: testEmail,
        password: testPassword,
      }),
    });

    const data = await loginRes.json() as any;
    if (loginRes.status === 200 && data.token) {
      logSuccess("User Login Endpoint");
      authToken = data.token;
    } else {
      throw new Error(`Status ${loginRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("User Login Endpoint", error);
    process.exit(1);
  }

  // 3. Create Company
  try {
    const companyRes = await fetch(`${BASE_URL}/companies`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        companyName: `Test Corp Inc ${Date.now()}`,
        package: "15 LPA",
        eligibility: "B.Tech CSE/IT CGPA >= 7.5",
        driveDate: "2026-10-20",
        registrationLink: "https://jobs.example.com/test-corp-drive",
        description: "Innovative testing corporation.",
      }),
    });

    const data = await companyRes.json() as any;
    if (companyRes.status === 201 && data._id) {
      logSuccess("Create Company Endpoint");
      companyId = data._id;
    } else {
      throw new Error(`Status ${companyRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("Create Company Endpoint", error);
    process.exit(1);
  }

  // 4. Get Companies
  try {
    const getCompaniesRes = await fetch(`${BASE_URL}/companies`);
    const data = await getCompaniesRes.json() as any;
    if (getCompaniesRes.status === 200 && Array.isArray(data)) {
      const found = data.some((c: any) => c._id === companyId);
      if (found) {
        logSuccess("Get Companies List Endpoint (Created company exists in list)");
      } else {
        throw new Error("Created company not found in GET /companies list");
      }
    } else {
      throw new Error(`Status ${getCompaniesRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("Get Companies List Endpoint", error);
    process.exit(1);
  }

  // 5. Get Company By ID
  try {
    const getCompanyByIdRes = await fetch(`${BASE_URL}/companies/${companyId}`);
    const data = await getCompanyByIdRes.json() as any;
    if (getCompanyByIdRes.status === 200 && data._id === companyId) {
      logSuccess("Get Company By ID Endpoint");
    } else {
      throw new Error(`Status ${getCompanyByIdRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("Get Company By ID Endpoint", error);
    process.exit(1);
  }

  // 6. Create Message (HTTP)
  try {
    const msgRes = await fetch(`${BASE_URL}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        companyId: companyId,
        text: "Hello everyone, welcome to the recruitment drive room!",
      }),
    });

    const data = await msgRes.json() as any;
    if (msgRes.status === 201 && data._id) {
      logSuccess("Create Message Endpoint (HTTP)");
    } else {
      throw new Error(`Status ${msgRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("Create Message Endpoint (HTTP)", error);
    process.exit(1);
  }

  // 7. Get Messages
  try {
    const getMsgsRes = await fetch(`${BASE_URL}/messages/${companyId}`, {
      headers: {
        Authorization: `Bearer ${authToken}`,
      },
    });

    const data = await getMsgsRes.json() as any;
    if (getMsgsRes.status === 200 && Array.isArray(data)) {
      const found = data.some((m: any) => m.text.includes("welcome to the recruitment drive"));
      if (found) {
        logSuccess("Get Messages Endpoint (HTTP message retreived successfully)");
      } else {
        throw new Error("Created message not found in message room history");
      }
    } else {
      throw new Error(`Status ${getMsgsRes.status}: ${JSON.stringify(data)}`);
    }
  } catch (error) {
    logFailure("Get Messages Endpoint", error);
    process.exit(1);
  }

  // 8. WebSocket test
  logSection(`Testing WebSockets (${WS_URL})`);
  try {
    await testWebSocket(companyId, userId);
    logSuccess("WebSocket Room Joining & Messaging Flow");
  } catch (error) {
    logFailure("WebSocket Room Joining & Messaging Flow", error);
    process.exit(1);
  }

  logSection("All Backend API & WebSocket Tests Passed Successfully!");
  process.exit(0);
}

function testWebSocket(companyId: string, userId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(WS_URL);
    const timeout = setTimeout(() => {
      ws.close();
      reject(new Error("WebSocket verification timed out after 5 seconds"));
    }, 5000);

    ws.on("open", () => {
      // 1. Join room
      ws.send(
        JSON.stringify({
          type: "join_company",
          companyId,
          userId,
        })
      );

      // 2. Wait slightly and send message
      setTimeout(() => {
        ws.send(
          JSON.stringify({
            type: "send_message",
            companyId,
            userId,
            senderName: "API Test User",
            text: "Hello from WebSocket test script!",
          })
        );
      }, 500);
    });

    ws.on("message", (message) => {
      try {
        const payload = JSON.parse(message.toString());
        if (
          payload.type === "receive_message" &&
          payload.message &&
          payload.message.text === "Hello from WebSocket test script!"
        ) {
          clearTimeout(timeout);
          ws.close();
          resolve();
        }
      } catch (err) {
        // Ignored or handle schema mismatch
      }
    });

    ws.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
}

runTests();
