# Otomasi GitHub Actions

## Persiapan sekali saja
1. Buat repo publik `kampus-ai` (runner standar gratis untuk repo publik)
2. Buat API key gratis di https://aistudio.google.com
3. Settings > Secrets and variables > Actions: secret `GEMINI_API_KEY`, variable `GEMINI_MODEL` (misalnya gemini-3.5-flash-lite, cek dulu yang masih gratis di AI Studio)

GitHub Models sudah dipensiunkan sejak 30 Juli 2026, jadi jangan dipakai.
freeLLMAPI di komputer sendiri tidak bisa dijangkau runner GitHub lewat localhost.

## Jadwal (.github/workflows/kampus.yml)
Workflow ini butuh scripts/think.mjs, scout.mjs, dan validate.mjs yang belum ditulis.

```yaml
name: Kampus Hidup
on:
  schedule:
    - cron: '17 */6 * * *'   # berpikir tiap 6 jam
    - cron: '43 1 * * *'     # scout harian (08.43 WIB)
  workflow_dispatch:
permissions:
  contents: write
concurrency:
  group: kampus
jobs:
  jalan:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Cari skill
        if: github.event.schedule == '43 1 * * *' || github.event_name == 'workflow_dispatch'
        run: node scripts/scout.mjs
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
          GEMINI_MODEL: ${{ vars.GEMINI_MODEL }}
      - name: Berpikir
        if: github.event.schedule != '43 1 * * *'
        run: node scripts/think.mjs
        env:
          GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
          GEMINI_MODEL: ${{ vars.GEMINI_MODEL }}
      - name: Validasi lalu simpan
        run: |
          node scripts/validate.mjs
          git config user.name "kampus-bot"
          git config user.email "kampus-bot@users.noreply.github.com"
          git add data
          git diff --cached --quiet || git commit -m "kampus: update"
          git push
```

## Pencari talent dan skill (scout.mjs)
1. Cari lewat GitHub Search API: topik per divisi (ai-agents, claude-skills, design-system, finance)
2. Saring: ada lisensi, aktif 90 hari terakhir, belum ada di katalog
3. Baca README saja, lalu LLM memberi skor relevansi 1-10 dan ringkasan
4. Skor 7 ke atas masuk data/skills.json beserta tautan dan lisensi
5. "Talent" = agen baru dibuat dari skill terpilih, maksimal 20 agen

**Kode dari repo temuan tidak pernah diunduh untuk dijalankan.** Repo asing bisa berisi kode pencuri API key atau instruksi tersembunyi.

## Supaya minim perawatan
- Satu panggilan LLM per siklus untuk semua agen yang ikut (hemat kuota)
- Kena limit (429): lewati siklus, coba lagi di jadwal berikutnya
- Balasan bukan JSON valid: buang, pakai state lama
- Gagal 3 kali beruntun: buka GitHub Issue otomatis (perlu izin `issues: write`)
- Jadwal di repo publik dimatikan kalau 60 hari tanpa aktivitas; cek sesekali apakah masih jalan
