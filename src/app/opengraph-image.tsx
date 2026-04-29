import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Room Rental Management";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(160deg, rgba(17,31,67,1) 0%, rgba(28,53,106,1) 65%, rgba(214,176,92,1) 100%)",
          color: "white",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 64,
          fontWeight: 700,
        }}
      >
        Room Rental Dashboard
      </div>
    ),
    { ...size },
  );
}
