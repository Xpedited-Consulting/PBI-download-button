const DOWNLOAD_BUTTON_TYPE = "downloadbuttonFA26E5669EC54966B77CDF2A86CCFD32";

const embeddedInstance = powerbi.embeds?.[0];
embeddedInstance.on("visualClicked", async (ev) => {
    if (ev.detail.visual.type !== DOWNLOAD_BUTTON_TYPE)
        return;

    const visualName = ev.detail.visual.name;
    const activePage = await embeddedInstance.getActivePage();
    const visual = await activePage.getVisualByName(visualName);

    const exportedData = await visual.exportData();
    const fileDate = new Date().toISOString().substring(0, 19).replace('T', ' ');
    const fileNameParts = ['Export ', visual.title, fileDate].filter(x => Boolean(x) && x != "Download button")
    const fileName = fileNameParts.join(' ') + '.csv';

    // Simulate file download
    const pom = document.createElement('a');
    pom.setAttribute('href', 'data:text/csv;charset=utf-8,' + '\uFEFF' + 'sep=,\n' + encodeURIComponent(exportedData.data));
    pom.setAttribute('download', fileName);

    if (document.createEvent) {
        var event = document.createEvent('MouseEvents');
        event.initEvent('click', true, true);
        pom.dispatchEvent(event);
    }
    else {
        pom.click();
    }
});