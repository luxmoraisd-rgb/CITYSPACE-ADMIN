package app.export;

import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.pdfbox.pdmodel.*;
import org.apache.pdfbox.pdmodel.font.PDType0Font;
import org.springframework.stereotype.Component;
import java.io.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Component
public class ReportWriter {
	public byte[] write(ExportFormat format, Map<String, List<Map<String, Object>>> sections) {
		try {
			return switch (format) {
			case CSV -> csv(sections);
			case XLSX -> excel(sections);
			case PDF -> pdf(sections);
			};
		} catch (IOException e) {
			throw new UncheckedIOException("Could not write report", e);
		}
	}

	private String display(Object value) {
		if (value == null)
			return "";
		if (value instanceof BigDecimal decimal)
			return decimal.toPlainString();
		return value.toString();
	}

	private String csvField(Object value) {
		String text = display(value);
		if (value instanceof String && (text.startsWith("\t") || text.startsWith("\r") || text.startsWith("\n")
				|| text.stripLeading().matches("(?s)^[=+@-].*")))
			text = "'" + text;
		return "\"" + text.replace("\"", "\"\"") + "\"";
	}

	private byte[] csv(Map<String, List<Map<String, Object>>> sections) {
		// A single rectangular CSV can carry several report tables without losing their
		// headers.
		var out = new StringBuilder("section,row,field,value\r\n");
		sections.forEach((section, rows) -> {
			if (rows.isEmpty())
				out.append(csvField(section)).append(",0,,\r\n");
			int n = 0;
			for (var row : rows) {
				n++;
				for (var entry : row.entrySet())
					out.append(csvField(section)).append(',').append(n).append(',').append(csvField(entry.getKey()))
							.append(',').append(csvField(entry.getValue())).append("\r\n");
			}
		});
		return out.toString().getBytes(StandardCharsets.UTF_8);
	}

	private byte[] excel(Map<String, List<Map<String, Object>>> sections) throws IOException {
		try (var book = new XSSFWorkbook(); var out = new ByteArrayOutputStream()) {
			for (var section : sections.entrySet()) {
				var sheet = book.createSheet(section.getKey());
				var data = section.getValue();
				if (data.isEmpty()) {
					sheet.createRow(0).createCell(0).setCellValue("No matching rows");
					continue;
				}
				var keys = new ArrayList<>(data.get(0).keySet());
				var header = sheet.createRow(0);
				for (int i = 0; i < keys.size(); i++)
					header.createCell(i).setCellValue(keys.get(i));
				int index = 1;
				for (var values : data) {
					var row = sheet.createRow(index++);
					for (int i = 0; i < keys.size(); i++) {
						Object v = values.get(keys.get(i));
						var cell = row.createCell(i);
						if (v instanceof Number n && new BigDecimal(n.toString()).precision() <= 15)
							cell.setCellValue(n.doubleValue());
						else if (v != null)
							cell.setCellValue(display(v));
					}
				}
				sheet.createFreezePane(0, 1);
				for (int i = 0; i < keys.size(); i++)
					sheet.setColumnWidth(i, 24 * 256);
			}
			book.write(out);
			return out.toByteArray();
		}
	}

	private byte[] pdf(Map<String, List<Map<String, Object>>> sections) throws IOException {
		try (var doc = new PDDocument();
				var out = new ByteArrayOutputStream();
				var input = ReportWriter.class.getResourceAsStream("/reports/DejaVuSans.ttf")) {
			var font = PDType0Font.load(doc, Objects.requireNonNull(input, "Report font"));
			try (var text = new PdfText(doc, font)) {
				for (var section : sections.entrySet()) {
					text.line(section.getKey());
					if (section.getValue().isEmpty())
						text.line("No matching rows");
					int count = 0;
					for (var row : section.getValue()) {
						text.line("Row " + (++count));
						for (var entry : row.entrySet())
							text.line(entry.getKey() + " = " + display(entry.getValue()));
					}
					text.line("");
				}
			}
			doc.save(out);
			return out.toByteArray();
		}
	}

	private static class PdfText implements AutoCloseable {
		private final PDDocument document;
		private final PDType0Font font;
		private PDPageContentStream stream;
		private int lines;

		PdfText(PDDocument document, PDType0Font font) {
			this.document = document;
			this.font = font;
		}

		void line(String text) throws IOException {
			var buffer = new StringBuilder();
			float width = 0;
			for (int cp : text.codePoints().toArray()) {
				String ch = Character.isISOControl(cp) ? " " : Character.toString(cp);
				float w;
				try {
					w = font.getStringWidth(ch) / 100;
				} catch (IllegalArgumentException ex) {
					ch = "?";
					w = font.getStringWidth(ch) / 100;
				}
				if (width + w > 530) {
					emit(buffer.toString());
					buffer.setLength(0);
					width = 0;
				}
				buffer.append(ch);
				width += w;
			}
			emit(buffer.toString());
		}

		private void emit(String line) throws IOException {
			if (stream == null || lines == 50) {
				close();
				var page = new PDPage();
				document.addPage(page);
				stream = new PDPageContentStream(document, page);
				stream.beginText();
				stream.setFont(font, 10);
				stream.setLeading(14);
				stream.newLineAtOffset(36, 750);
				lines = 0;
			}
			stream.showText(line);
			stream.newLine();
			lines++;
		}

		public void close() throws IOException {
			if (stream != null) {
				stream.endText();
				stream.close();
				stream = null;
			}
		}
	}
}