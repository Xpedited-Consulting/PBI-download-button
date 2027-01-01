import "./../style/visual.less";
import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { VisualFormattingSettingsModel } from "./settings";

/**
 * Serialises one cell as an RFC 4180 quoted field. String values that a
 * spreadsheet could interpret as a formula (leading = + - @ tab or CR) are
 * prefixed with a single quote so they are treated as text.
 */
export function escapeCsvCell(val: unknown): string {
  let text: string;
  if (val === null || val === undefined) {
    text = "";
  } else if (val instanceof Date) {
    // An invalid Date would make toISOString() throw and abort the export.
    text = Number.isNaN(val.getTime()) ? "" : val.toISOString();
  } else {
    text = String(val);
    if (typeof val === "string" && /^[=+\-@\t\r]/.test(text)) {
      text = `'${text}`;
    }
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export class Visual implements powerbi.extensibility.visual.IVisual {
  private target: HTMLElement;
  private formattingSettings: VisualFormattingSettingsModel;
  private formattingSettingsService: FormattingSettingsService;
  private host: powerbi.extensibility.visual.IVisualHost;
  private selectionManager: powerbi.extensibility.ISelectionManager;

  constructor(options: powerbi.extensibility.visual.VisualConstructorOptions) {
    this.host = options.host;
    this.target = options.element;
    this.formattingSettingsService = new FormattingSettingsService();
    this.selectionManager = this.host.createSelectionManager();
    this.target.classList.add("download-button-visual");
    this.target.addEventListener("contextmenu", (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      void this.selectionManager.showContextMenu(null, {
        x: event.clientX,
        y: event.clientY,
      });
    });
    this.resetHtml();
  }

  private resetHtml() {
    this.target.replaceChildren();
  }

  public update(options: powerbi.extensibility.visual.VisualUpdateOptions) {
    const dataView = options.dataViews?.[0];
    if (!dataView?.table) return;

    this.resetHtml();
    this.formattingSettings =
      this.formattingSettingsService.populateFormattingSettingsModel(
        VisualFormattingSettingsModel,
        dataView
      );

    const btn = document.createElement("button");
    btn.className = "download-button";
    const buttonText =
      this.formattingSettings.tableSettings.buttonText.value ||
      this.formattingSettings.tableSettings.buttonText.placeholder;

    btn.textContent = buttonText;
    btn.setAttribute(
      "aria-label",
      `${buttonText}. Export the current filtered data to CSV.`
    );

    btn.setAttribute(
      "style",
      this.formattingSettings.tableSettings.cssStyle.value
    );

    if (
      this.formattingSettings.tableSettings.disableWhenEmpty.value &&
      dataView.table.rows.length <= 0
    ) {
      btn.disabled = true;
    }

    btn.onclick = async () => {
      const csv = [
        dataView.table.columns.map((c) => c.displayName),
        ...dataView.table.rows,
      ]
        .map((row) => row.map((val) => escapeCsvCell(val)).join(","))
        .join("\r\n");

      const fileName =
        this.formattingSettings.tableSettings.fileName.value ||
        this.formattingSettings.tableSettings.fileName.placeholder;

      await this.host.downloadService.exportVisualsContent(
        csv,
        fileName,
        "csv",
        "CSV export"
      );
    };

    this.target.appendChild(btn);
  }

  public getFormattingModel() {
    return this.formattingSettings.tableSettings
      ? this.formattingSettingsService.buildFormattingModel(
          this.formattingSettings
        )
      : undefined;
  }
}
