FROM python:3.11-slim

WORKDIR /app

# Install backend dependencies
COPY review-ui/requirements.txt /app/review-ui/requirements.txt
RUN pip install --no-cache-dir -r /app/review-ui/requirements.txt

# Copy review-ui application and compiled PDFs
COPY review-ui /app/review-ui
COPY pdf /app/pdf

ENV REVIEW_PDF_DIR=/app/pdf
ENV REVIEW_DB_PATH=/app/review-ui/data/review.sqlite3
ENV PORT=8080

EXPOSE 8080

CMD ["sh", "-c", "uvicorn backend.app:app --app-dir /app/review-ui --host 0.0.0.0 --port ${PORT:-8080}"]
