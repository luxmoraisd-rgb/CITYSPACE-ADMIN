package app.export;

import java.util.Locale;

public enum ExportFormat {
	CSV("text/csv;charset=UTF-8"), XLSX("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),
	PDF("application/pdf");

	public final String mime;

	ExportFormat(String mime) {
		this.mime = mime;
	}

	public static ExportFormat parse(String s) {
		try {
			return valueOf(s.toUpperCase(Locale.ROOT));
		} catch (IllegalArgumentException e) {
			throw new IllegalArgumentException("format must be CSV, XLSX or PDF");
		}
	}
}