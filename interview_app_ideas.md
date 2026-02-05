# Brainstorming Ý tưởng Ứng dụng Interview Prep

Tài liệu này tổng hợp các ý tưởng phát triển ứng dụng ôn luyện phỏng vấn cá nhân dựa trên dữ liệu từ Obsidian Vault (Second Brain).

---

## 1. Ý tưởng về Kiến trúc & Giải pháp Kỹ thuật

### Vấn đề Bảo mật & Truy cập Tệp
Trình duyệt web (browser) vì lý do bảo mật sẽ không cho phép truy cập trực tiếp vào hệ thống tệp tin (File System) của máy tính. 

**Giải pháp:** Sử dụng công nghệ **Next.js**. Đây là giải pháp "Full-stack" có phần Server-side (Node.js) chạy ngầm. Phần Server này có quyền đọc file trên máy tính (thông qua module `fs`) khi được cung cấp đường dẫn tuyệt đối.

### Cơ chế quét dữ liệu (Scan & Parse)
*   **Source of Truth:** Folder `30_Wiki` trong Obsidian chính là Database.
*   **Biến môi trường (Environment Variable):** Cấu hình đường dẫn tuyệt đối trong file `.env.local`:
    `OBSIDIAN_VAULT_PATH=/Users/tatanh/Documents/ChangeMe`
*   **Luồng xử lý:**
    1.  **Request:** Frontend gọi API nội bộ (ví dụ: `/api/questions`).
    2.  **Server-side:** Node.js đọc `process.env.OBSIDIAN_VAULT_PATH`, quét qua các thư mục `@30_Wiki/...` và đọc nội dung `.md`.
    3.  **Parsing:** Sử dụng Regex hoặc thư viện phân tích Markdown để tách nội dung dựa trên Header (### hoặc ##). 
        *   *Ví dụ:* Header 3 (`###`) -> Câu hỏi; Nội dung phía dưới -> Câu trả lời.
    4.  **Response:** Trả về dữ liệu dạng JSON cho giao diện hiển thị.

---

## 2. Ý tưởng về Tính năng (Features)

### Nhóm tính năng cốt lõi (MVP)
1.  **Chế độ Flashcard (Lật thẻ):** Hiển thị ngẫu nhiên câu hỏi, bấm để lật thẻ xem đáp án, đánh giá mức độ thuộc bài.
2.  **Duyệt theo chủ đề (Category Browser):** Menu phân cấp theo thư mục (Java Core, Spring Boot, SQL...).
3.  **Lọc câu hỏi (Filter):** Lọc theo trạng thái "Đã thuộc" hoặc "Cần ôn lại".
4.  **Home Dashboard:** Thống kê tổng số câu hỏi và tiến độ ôn tập theo từng chủ đề.
5.  **List View:** Danh sách toàn bộ câu hỏi để tra cứu nhanh kèm thanh Search.

### Nhóm tính năng nâng cao (Nice-to-have)
6.  **Chế độ "Phỏng vấn thử" (Mock Interview):** Sinh bộ đề ngẫu nhiên theo chủ đề đã chọn kèm đồng hồ đếm ngược.
7.  **Voice-to-Text (Luyện trả lời):** Ghi âm và chuyển giọng nói thành văn bản để so sánh với đáp án gốc.
8.  **Quick Search:** Tìm kiếm từ khóa xuyên suốt toàn bộ Vault.

---

## 3. Kế hoạch Phát triển (Development Plan)

### Thông tin Ứng dụng
*   **Tên:** Interview Brain (Interview Prep).
*   **Loại:** Web Application (Chạy local).
*   **Mục đích:** Tự động hóa việc ôn luyện từ ghi chú cá nhân.

### Tech Stack
*   **Framework:** Next.js (App Router).
*   **Language:** TypeScript.
*   **Styling:** Tailwind CSS + Shadcn/UI.
*   **Markdown Processing:** `gray-matter`, `react-markdown`, `remark/unified`.

### Parsing Strategy
*   Tự động tách câu hỏi dựa trên pattern: `### [Số]. [Nội dung câu hỏi]`
*   Nội dung phía dưới header được coi là câu trả lời cho đến khi gặp header tiếp theo.