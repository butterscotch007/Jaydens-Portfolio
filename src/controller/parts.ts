/** Plain descriptions of the parts, kept free of 3D code so the page can show them straight away. */
export type PartId = "case" | "gimbals" | "esp32" | "charger" | "battery" | "regulator" | "keys" | "toggles"

export const parts: { id: PartId; name: string; text: string }[] = [
  { id: "case", name: "3D printed case", text: "Two halves I designed in Onshape, held together by a screw in each corner." },
  { id: "gimbals", name: "Joystick gimbals", text: "Two-axis gimbals like those in a drone transmitter. Drag either stick to move it." },
  { id: "esp32", name: "ESP32-S3 board", text: "Reads the controls and sends them over Bluetooth or ESP-NOW." },
  { id: "charger", name: "18650 charging module", text: "A 4056 charger board with its own USB-C port, clamped under the ESP32-S3." },
  { id: "battery", name: "18650 battery", text: "One rechargeable lithium-ion cell, held in a cradle printed into the case." },
  { id: "regulator", name: "3.3 V regulator", text: "Turns the battery's changing voltage into a steady 3.3 V supply." },
  { id: "keys", name: "Shoulder buttons", text: "Two mechanical keyboard switches with translucent keycaps, one for each index finger." },
  { id: "toggles", name: "Toggle switches", text: "Two metal toggles on the front edge, facing whoever is holding it." },
]
