# Specialty-Based Ticket Routing System

## Overview
Sistem ini memungkinkan tiket helpdesk secara otomatis di-assign ke teknisi yang tepat berdasarkan:
- **Specialty matching**: Kategori tiket dipetakan ke specialty teknisi
- **Workload balancing**: Teknisi dengan beban kerja lebih rendah diprioritaskan  
- **Online status**: Hanya teknisi yang online yang bisa menerima assignment

## Database Changes

### 1. User Table Extensions
```sql
-- Kolom baru yang ditambahkan ke table user:
specialties (JSON) - Array specialty teknisi ['Hardware', 'Software', 'Network']
is_online (BOOLEAN) - Status online teknisi  
max_concurrent_tickets (INT) - Maksimal tiket bersamaan (default: 5)
role (ENUM) - Technicians menggunakan role 'operator' dengan specialties
```

### 2. Sample Technician Data (Role: operator dengan specialties)
- **Ahmad Rizki** (NRP: 99887766): Hardware Team - ['Hardware Team']
- **Budi Santoso** (NRP: 88776655): Network Team - ['Network Team'] 
- **Citra Dewi** (NRP: 77665544): Software Team - ['Software Team']
- **Dani Pratama** (NRP: 66554433): IT Support Team - ['IT Support Team']
- **Eka Sari** (NRP: 55443322): Hardware Team - ['Hardware Team']
- **Fajar Nugroho** (NRP: 44332211): Network Team - ['Network Team']

## Category to Team Mapping

### Hardware Issues → Hardware Team
- Kategori: hardware, komputer, printer, server, proyektor, scanner, pc, laptop
- Teknisi: Ahmad Rizki, Eka Sari

### Network Issues → Network Team  
- Kategori: network, jaringan, internet, wifi, koneksi, router, switch
- Teknisi: Budi Santoso, Fajar Nugroho

### Software Issues → Software Team
- Kategori: software, aplikasi, sistem, email, program, operating
- Teknisi: Citra Dewi

### General/Account Issues → IT Support Team
- Kategori: akun, password, login, access, user, permission, support
- Teknisi: Dani Pratama

## API Endpoints

### 1. Auto-Assignment
```
PATCH /api/v1/aduans/{id}/auto-assign
```
Otomatis assign tiket ke teknisi terbaik berdasarkan:
- Relevance score (100 poin untuk specialty match)
- Workload penalty (dikurangi berdasarkan % workload)  
- Priority bonus (Urgent +20, High +10)

### 2. Get Suggested Technicians
```
GET /api/v1/aduans/{id}/suggested-technicians
```
Mengembalikan daftar teknisi yang diurutkan berdasarkan relevansi dengan detail:
- Nama & specialty
- Status online
- Workload percentage
- Availability status
- Relevance score

## Frontend Features

### AdminDispatcher Component
- **Smart Auto-Assign Button**: Otomatis pilih teknisi terbaik
- **Manual Assignment**: Dropdown teknisi dengan info specialty & workload
- **Suggested Technician**: Rekomendasi teknisi untuk tiket yang dipilih
- **Technician Status Panel**: Real-time status semua teknisi

### Example Workflow
1. **User melaporkan**: "Printer rusak tidak bisa print"
2. **Kategori**: Hardware/Printer  
3. **Auto-assignment**: Sistem cari teknisi dengan specialty 'Hardware Team'
4. **Hasil**: Ahmad Rizki atau Eka Sari (yang workload-nya lebih rendah)
5. **Fallback**: Jika tidak ada yang available, suggest teknisi dari IT Support Team

## Smart Scoring Algorithm

```php
$score = 0;

// Base score untuk specialty match
if ($technician->hasSpecialty($requiredSpecialty)) {
    $score += 100;
}

// Bonus untuk general support
if ($technician->hasSpecialty('General')) {
    $score += 30;
}

// Penalty berdasarkan workload
$workloadPenalty = $technician->getWorkloadPercentage();
$score -= $workloadPenalty;

// Bonus berdasarkan prioritas tiket
if ($priority === 'Urgent') {
    $score += 20;
} elseif ($priority === 'High') {
    $score += 10;
}
```

## User Model Methods

```php
// Check specialty
$technician->hasSpecialty('Hardware')

// Get current workload
$technician->getCurrentTicketCount()

// Check availability  
$technician->isAvailableForNewTicket()

// Get workload percentage
$technician->getWorkloadPercentage()
```

## Usage Example

### Auto-Assignment (Recommended)
```javascript
// Frontend - AdminDispatcher
const handleAutoAssign = async (ticketId) => {
  const response = await fetch(`/api/v1/aduans/${ticketId}/auto-assign`);
  // Sistem otomatis pilih teknisi terbaik
}
```

### Manual Assignment
```javascript  
// Frontend - AdminDispatcher
const getSuggestions = async (ticketId) => {
  const response = await fetch(`/api/v1/aduans/${ticketId}/suggested-technicians`);
  // Tampilkan daftar teknisi terurut berdasarkan relevansi
}
```

## Benefits

1. **Efisiensi**: Tiket langsung ke teknisi yang tepat
2. **Load Balancing**: Distribusi merata berdasarkan workload
3. **Expertise Matching**: Masalah ditangani oleh ahlinya
4. **Fallback System**: Ada alternatif jika auto-assign gagal
5. **Transparency**: Admin bisa lihat alasan assignment

## Migration Commands
```bash
# Run migration untuk menambah kolom specialty
php artisan migrate

# Seed data teknisi dengan specialty
php artisan db:seed --class=TechnicianSeeder
```

Sistem ini mengotomatisasi proses assignment sambil tetap memberikan kontrol penuh kepada admin dispatcher untuk override jika diperlukan.