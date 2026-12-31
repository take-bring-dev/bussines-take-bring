import { formatDimensions } from "@/lib/load-cargo";

type CargoLoad = {
  id: string;
  lengthCm: number | null;
  widthCm: number | null;
  heightCm: number | null;
  hazardous: boolean;
  hazardousDescription: string | null;
  forkliftRequired: boolean;
  refrigerated: boolean;
  temperatureReportRequired: boolean;
  temperatureMode: string;
  deliveryTempC: number | null;
  temperatureLogs: string | null;
  temperatureReportFileName: string | null;
  temperatureReportAt: Date | string | null;
};

export function cargoExtraRows(
  load: CargoLoad,
  labels: {
    dimensions: string;
    dangerousGoods: string;
    forklift: string;
    refrigerated: string;
    tempReportRequired: string;
    temperatureMode: string;
    deliveryTemp: string;
    temperatureLogs: string;
    yes: string;
    no: string;
    dash: string;
    modeLabel: (mode: string) => string;
  },
): [string, string][] {
  const rows: [string, string][] = [];
  const dims = formatDimensions(load.lengthCm, load.widthCm, load.heightCm);
  if (dims) rows.push([labels.dimensions, dims]);
  if (load.hazardous) {
    rows.push([
      labels.dangerousGoods,
      load.hazardousDescription?.trim() || labels.yes,
    ]);
  }
  rows.push([labels.forklift, load.forkliftRequired ? labels.yes : labels.no]);
  rows.push([labels.refrigerated, load.refrigerated ? labels.yes : labels.no]);
  rows.push([labels.temperatureMode, labels.modeLabel(load.temperatureMode)]);
  if (load.refrigerated) {
    rows.push([
      labels.tempReportRequired,
      load.temperatureReportRequired ? labels.yes : labels.no,
    ]);
  }
  if (load.temperatureReportAt) {
    rows.push([
      labels.deliveryTemp,
      load.deliveryTempC != null ? `${load.deliveryTempC} °C` : labels.dash,
    ]);
    if (load.temperatureLogs) {
      rows.push([labels.temperatureLogs, load.temperatureLogs]);
    }
  }
  return rows;
}

export function TemperatureReportFileLink({
  loadId,
  fileName,
  label,
}: {
  loadId: string;
  fileName: string | null;
  label: string;
}) {
  if (!fileName) return null;
  return (
    <a
      href={`/api/loads/${loadId}/temperature-report`}
      className="text-xs font-semibold text-primary hover:underline"
    >
      {label}: {fileName}
    </a>
  );
}
