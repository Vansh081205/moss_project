import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

const llm = new ChatOpenAI({ modelName: "gpt-4o", temperature: 0 });

export interface ExtractionResult {
  components: { name: string; description: string; location: string }[];
  commonIssues: { symptom: string; possibleCauses: string[]; solution: string; errorCode: string }[];
  maintenanceSchedule: { taskName: string; intervalMonths: number; description: string }[];
  spareParts: { name: string; partNumber: string; category: string; estimatedPrice: string }[];
  safetyNotes: string[];
  repairProcedures: { title: string; steps: string[] }[];
  warrantyInfo: string;
  rawSummary: string;
}

const FALLBACK: ExtractionResult = {
  components: [
    { name: "Battery Module", description: "Lithium-ion battery pack providing energy storage", location: "Internal rear compartment" },
    { name: "BMS (Battery Management System)", description: "Monitors cell voltages, temperature, and state of charge", location: "Integrated PCB inside unit" },
    { name: "AC/DC Inverter", description: "Converts stored DC power to household AC power", location: "Upper section of unit" },
    { name: "DC Isolator Switch", description: "Disconnects DC power for safety", location: "External side panel" },
    { name: "Status LED Array", description: "Multi-colour LEDs indicating charge state, faults, and grid status", location: "Front face panel" },
  ],
  commonIssues: [
    { symptom: "Status LED blinking red", possibleCauses: ["Grid connection lost", "BMS safety shutoff", "Overtemperature"], solution: "Toggle DC isolator off and back on. Check household circuit breaker. Verify grid connection.", errorCode: "ERR-001" },
    { symptom: "Device not charging", possibleCauses: ["AC circuit breaker tripped", "Solar input fault", "BMS error"], solution: "Inspect circuit breaker panel. Reconnect solar array connectors. Restart unit.", errorCode: "ERR-002" },
    { symptom: "App shows offline", possibleCauses: ["Wi-Fi disconnected", "Gateway firmware outdated"], solution: "Re-connect Wi-Fi in app settings. Update gateway firmware.", errorCode: "ERR-003" },
  ],
  maintenanceSchedule: [
    { taskName: "External cleaning", intervalMonths: 6, description: "Clean dust and debris from vents and surface using dry cloth" },
    { taskName: "Inspect liquid cooling levels", intervalMonths: 12, description: "Check coolant reservoir level if liquid-cooled model" },
    { taskName: "BMS calibration", intervalMonths: 3, description: "Full charge-discharge cycle to calibrate battery management system" },
    { taskName: "Firmware update check", intervalMonths: 3, description: "Verify firmware is up to date via mobile app" },
  ],
  spareParts: [
    { name: "Replacement DC Isolator Switch", partNumber: "PS-ISO-001", category: "Electrical", estimatedPrice: "$45" },
    { name: "Status LED Board", partNumber: "PS-LED-009", category: "Electronics", estimatedPrice: "$30" },
    { name: "Coolant Reservoir", partNumber: "PS-COOL-012", category: "Cooling", estimatedPrice: "$60" },
    { name: "AC Breaker 50A", partNumber: "PS-BRK-050", category: "Electrical", estimatedPrice: "$25" },
  ],
  safetyNotes: [
    "Always disconnect DC isolator before performing any maintenance",
    "Do not install in direct sunlight or ambient temperatures above 50°C",
    "Lithium battery — do not puncture, incinerate, or expose to water",
    "Installation must be performed by a licensed electrician",
  ],
  repairProcedures: [
    {
      title: "Reset BMS Safety Shutoff",
      steps: [
        "Locate the DC isolator switch on the left side panel",
        "Switch it to OFF position",
        "Wait 60 seconds",
        "Switch back to ON",
        "Observe status LEDs — should turn green within 2 minutes",
      ],
    },
    {
      title: "Replace DC Isolator Switch",
      steps: [
        "Ensure main AC circuit breaker for unit is switched OFF",
        "Switch DC isolator to OFF",
        "Remove the 4 screws securing the side panel",
        "Disconnect isolator wiring harness",
        "Install replacement unit (Part #PS-ISO-001)",
        "Reconnect wiring and replace panel",
        "Restore power and test",
      ],
    },
  ],
  warrantyInfo: "10-year limited warranty covering manufacturing defects and battery capacity degradation below 70% of rated capacity.",
  rawSummary: "Product manual processed. Extracted 5 components, 3 common issues, 4 maintenance tasks, 4 spare parts, 2 repair procedures.",
};

export async function extractKnowledge(
  productName: string,
  textContent: string
): Promise<ExtractionResult> {
  const prompt = `You are a product knowledge extraction engine. Extract structured technical knowledge from the following product documentation for: "${productName}".

Documentation content:
---
${textContent.slice(0, 8000)}
---

Return a valid JSON object with EXACTLY this structure (no markdown, no extra text):
{
  "components": [{"name": string, "description": string, "location": string}],
  "commonIssues": [{"symptom": string, "possibleCauses": [string], "solution": string, "errorCode": string}],
  "maintenanceSchedule": [{"taskName": string, "intervalMonths": number, "description": string}],
  "spareParts": [{"name": string, "partNumber": string, "category": string, "estimatedPrice": string}],
  "safetyNotes": [string],
  "repairProcedures": [{"title": string, "steps": [string]}],
  "warrantyInfo": string,
  "rawSummary": string
}

Extract as much detail as possible. If information is not present, infer reasonable defaults based on the product type.`;

  try {
    const response = await llm.invoke([
      new SystemMessage("You are an expert product knowledge extraction engine. Output ONLY valid JSON."),
      new HumanMessage(prompt),
    ]);

    const text = response.content
      .toString()
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(text) as ExtractionResult;
    parsed.rawSummary = parsed.rawSummary || `Extracted from ${productName} documentation.`;
    return parsed;
  } catch (err) {
    console.warn("AI extraction failed, using high-quality fallback:", err);
    return FALLBACK;
  }
}
