
import { json } from "@remix-run/node";
import db from "../db.server";
import { authenticate } from "../shopify.server";

export const action = async ({ request }) => {
    try {
        const { liquid } = await authenticate.public.appProxy(request);

        if (!liquid) {
            return json({ message: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { shop, variantId, phoneNumber } = body;

        if (!shop || !variantId || !phoneNumber) {
            return json({ message: "Missing required fields" }, { status: 400 });
        }

        await db.backInStockSubscription.create({
            data: {
                shop,
                variantId: String(variantId),
                phoneNumber,
                status: "PENDING",
            },
        });

        return json({ message: "Success" }, { status: 200 });
    } catch (error) {
        console.error("Error saving subscription:", error);
        return json({ message: "Internal Server Error" }, { status: 500 });
    }
};
