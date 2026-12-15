
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
    DynamoDBDocumentClient,
    GetCommand
} = require("@aws-sdk/lib-dynamodb");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const client = new DynamoDBClient({});
const db = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.TABLE_NAME;
const JWT_SECRET = process.env.JWT_SECRET;

const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*"
};

exports.handler = async (event) => {
    try {
        const body = JSON.parse(event.body || "{}");

        const email = body.email?.trim().toLowerCase();
        const password = body.password;

        if (!email || !password) {
            return {
                statusCode: 400,
                headers,
                body: JSON.stringify({
                    message: "Email and password are required"
                })
            };
        }

        const result = await db.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: { email }
        }));

        const user = result.Item;

        if (!user) {
            return {
                statusCode: 401,
                headers,
                body: JSON.stringify({
                    message: "Invalid email or password"
                })
            };
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password
        );

        if (!validPassword) {
            return {
                statusCode: 401,
                headers,
                body: JSON.stringify({
                    message: "Invalid email or password"
                })
            };
        }

        const token = jwt.sign(
            {
                userId: user.userId,
                email: user.email
            },
            JWT_SECRET,
            { expiresIn: "1h" }
        );

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                message: `Welcome back, ${user.name}!`,
                token
            })
        };

    } catch (error) {
        console.error("Login error:", error);

        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({
                message: "Login failed"
            })
        };
    }
};
