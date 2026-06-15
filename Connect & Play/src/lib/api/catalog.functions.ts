import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const tierSchema = z.enum(["all", "basic", "standard", "pro", "premium"]);

/** Browse catalogue by tier — Basic uses Eporner, Standard/Pro use Lustpress. */
export const browseCatalog = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      tier: tierSchema.default("all"),
      category: z.string().optional(),
      perPage: z.coerce.number().int().min(1).max(60).default(60),
    }),
  )
  .handler(async ({ data }) => {
    const { browseCatalogHandler } = await import("./catalog.server");
    return browseCatalogHandler({
      tier: data.tier,
      category: data.category,
      perPage: data.perPage,
    });
  });

/** Resolve any catalogue video for the watch page. */
export const getCatalogVideo = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    const { getCatalogVideoHandler } = await import("./catalog.server");
    return getCatalogVideoHandler(data);
  });
