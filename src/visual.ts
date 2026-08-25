import "./../style/visual.less";
import powerbi from "powerbi-visuals-api";
import { FormattingSettingsService } from "powerbi-visuals-utils-formattingmodel";
import { VisualFormattingSettingsModel } from "./settings";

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
        .map((row) =>
          row.map((val) => JSON.stringify(val === null ? "" : val)).join(",")
        )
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
    return this.formattingSettingsService.buildFormattingModel(
      this.formattingSettings
    );
  }
}
