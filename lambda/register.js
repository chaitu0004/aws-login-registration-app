
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
    DynamoDBDocumentClient,
    PutCommand,
    GetCommand
} = require("@aws-sdk/lib-dynamodb");

const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;

const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
};

exports.handler = async (event) => {
    try {
        const body = JSON.parse(event.body || "{}");

        const name = body.name?.trim();
        const email = body.email?.trim().toLowerCase();
        const password = body.password;

        if (!name || !email || !password) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    message: "All fields are required"
                })
            };
        }

        if (password.length < 8) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    message: "Password must be at least 8 characters"
                })
            };
        }

        const existing = await db.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: { email }
        }));

        if (existing.Item) {
            return {
                statusCode: 409,
                headers,
                body: JSON.stringify({
                    message: "Email already registered"
                })
            };
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                userId: randomUUID(),
                email,
                name,
                password: hashedPassword,
                createdAt: new Date().toISOString()
            },
            ConditionExpression: "attribute_not_exists(email)"
        }));

        return {
            statusCode: 201,
            headers,
            body: JSON.stringify({
                message: "Registration successful! Please login."
            })
        };

    } catch (error) {
        console.error("Registration error:", error);

        if (error.name === "ConditionalCheckFailedException") {
            return {
                statusCode: 409,
                headers,
                body: JSON.stringify({
                    message: "Email already registered"
                })
            };
        }

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                message: "Registration failed"
            })
        };
    }
};
