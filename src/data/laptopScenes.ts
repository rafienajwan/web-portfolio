import type { Locale } from "@/lib/locale";

export interface LaptopScene {
  id: string;
  /** The project this code belongs to. */
  project: string;
  file: string;
  /** At most 7 lines of 41 characters: that is what the lid holds on a 360px phone. */
  code: string[];
  /** What the code above has done once it ran. */
  status: Record<Locale, string>;
}

/** Short samples written for the hero laptop, one per project, in the language each project uses. */
export const laptopScenes: LaptopScene[] = [
  {
    id: "medini",
    project: "Medini CRM",
    file: "visit-billing.service.ts",
    code: [
      "export class VisitBillingService {",
      "  async finish(visitId: string) {",
      "    const visit = await this.visits",
      "      .close(visitId);",
      "    return this.counter.queue(visit);",
      "  }",
      "}",
    ],
    status: { en: "Visit ready to bill", id: "Kunjungan siap ditagih" },
  },
  {
    id: "eventz",
    project: "Kamar Pelajar, eventz",
    file: "events.go",
    code: [
      "var event Event",
      "if c.ShouldBindJSON(&event) != nil {",
      "  c.Status(http.StatusBadRequest)",
      "  return",
      "}",
      "err := h.repo.Save(&event)",
      "respond(c, err, event)",
    ],
    status: { en: "Event saved", id: "Acara tersimpan" },
  },
  {
    id: "bitewise",
    project: "BiteWise",
    file: "mealHandler.js",
    code: [
      "async function addMeal(request, h) {",
      "  const { grams } = request.payload;",
      "  const { mealId } = request.params;",
      "  const meal = await getMeal(mealId);",
      "  const total = scale(meal, grams / 100);",
      "  return h.response({ grams, total });",
      "}",
    ],
    status: { en: "Meal logged", id: "Makanan tercatat" },
  },
  {
    id: "medic",
    project: "Medic E-Commerce",
    file: "OrderController.php",
    code: [
      "DB::beginTransaction();",
      "$product = Product::lockForUpdate()",
      "  ->findOrFail($item->product_id);",
      "if ($product->stock >= $item->quantity) {",
      "  Order::create($order);",
      "}",
      "DB::commit();",
    ],
    status: { en: "Stock checked, order placed", id: "Stok dicek, pesanan dibuat" },
  },
  {
    id: "floou",
    project: "Floou API",
    file: "ReviewController.php",
    code: [
      "if ($order->status !== 'completed') {",
      "  return response()->json([",
      "    'message' => 'Order not completed.',",
      "  ], 400);",
      "}",
      "$review = Review::create($data);",
      "return response()->json($review, 201);",
    ],
    status: { en: "Review published", id: "Ulasan terbit" },
  },
  {
    id: "orchestrator",
    project: "Mini Orchestrator",
    file: "self_healing.py",
    code: [
      "async def restart(self, service, node):",
      "    try:",
      "        await self.agent.restart(",
      "            node.agent_url, service)",
      "    except AgentClientError:",
      "        await self.reschedule(service)",
    ],
    status: { en: "Service healthy again", id: "Layanan pulih kembali" },
  },
  {
    id: "mirage",
    project: "MIRAGE",
    file: "proxy.py",
    code: [
      "async def proxy_request(request):",
      "    result = await inspect(request)",
      "    target = settings.real_app_url",
      "    if result.decision == TO_DECOY:",
      "        target = settings.decoy_url",
      "    return await forward(request, target)",
    ],
    status: { en: "Suspicious request sent to decoy", id: "Permintaan mencurigakan dialihkan" },
  },
];
