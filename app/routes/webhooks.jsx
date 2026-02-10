
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }) => {
    const { topic, shop, session, admin, payload } = await authenticate.webhook(request);

    if (!admin) {
        // The admin context isn't returned if the webhook fired after a shop was uninstalled.
        return new Response();
    }

    // The topics handled here should be declared in the shopify.app.toml.
    // More info: https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration
    switch (topic) {
        case "PRODUCTS_UPDATE":
            const product = payload;
            console.log(`Received PRODUCTS_UPDATE webhook for product: ${product.id}`);

            if (product.variants) {
                for (const variant of product.variants) {
                    // Check if variant is back in stock
                    if (variant.inventory_quantity > 0) {
                        console.log(`Variant ${variant.id} has inventory: ${variant.inventory_quantity}`);

                        // Find pending subscriptions for this variant
                        const subscriptions = await db.backInStockSubscription.findMany({
                            where: {
                                shop: shop,
                                variantId: String(variant.id),
                                status: "PENDING",
                            },
                        });

                        console.log(`Found ${subscriptions.length} pending subscriptions for variant ${variant.id}`);

                        for (const subscription of subscriptions) {
                            // Integrate with Twilio for SMS
                            try {
                                const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;
                                if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_PHONE_NUMBER) {
                                    const twilio = await import("twilio");
                                    const client = twilio.default(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

                                    const message = await client.messages.create({
                                        body: `Great news! The product ${product.title} (Variant: ${variant.title}) is back in stock. Buy it now!`,
                                        from: TWILIO_PHONE_NUMBER,
                                        to: subscription.phoneNumber,
                                    });
                                    console.log(`[TWILIO] SMS sent. SID: ${message.sid}`);
                                } else {
                                    console.warn("[TWILIO] Missing credentials in environment variables.");
                                }
                            } catch (error) {
                                console.error("[TWILIO] Failed to send SMS:", error);
                            }

                            console.log(`---------------------------------------------------`);
                            console.log(`[ALERT SENT] Processed subscription for ${subscription.phoneNumber}`);
                            console.log(`Product variant ${variant.id} is back in stock!`);
                            console.log(`---------------------------------------------------`);

                            // Update subscription status
                            await db.backInStockSubscription.update({
                                where: { id: subscription.id },
                                data: { status: "SENT" },
                            });
                        }
                    }
                }
            }
            break;
        case "APP_UNINSTALLED":
            if (session) {
                await db.session.deleteMany({ where: { shop } });
            }
            break;
        default:
            console.log("Unhandled webhook topic:", topic);
            break;
    }

    return new Response();
};
