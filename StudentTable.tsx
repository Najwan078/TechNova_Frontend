import { useState, useEffect } from 'react';
import UserAvatar from './UserAvatar';
import StudentModal from './StudentModal';
import AddStudentModal from './AddStudentModal';

// 🚀 TANGKAP KABEL NOTIFIKASI DARI DASHBOARD
interface StudentTableProps {
  onNotify?: (title: string, desc: string, type: string) => void;
}

interface Student {
  nim: string;
  nama: string;
  jurusan: string;
  semester: string;
  status: string;
  ipk: number;
}

export default function StudentTable({ onNotify }: StudentTableProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [searchType, setSearchType] = useState('nama'); 
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [langkah, setLangkah] = useState<number>(0); 
  
  const [activeAlgo, setActiveAlgo] = useState<string>('');

  const fetchStudents = (params = '') => {
    setLoading(true);
    fetch(`http://localhost:5000/api/mahasiswa${params}`)
      .then(res => {
        if (!res.ok) throw new Error("Gagal connect ke server");
        return res.json();
      })
      .then(data => {
        const dataMahasiswa = data && data.data ? data.data : (Array.isArray(data) ? data : []);
        setStudents(dataMahasiswa);
        setLangkah(data && data.langkah !== undefined ? data.langkah : 0);
        setLoading(false);
      })
      .catch(err => {
        console.error("Koneksi ke Python terputus:", err);
        setStudents([]); 
        setLoading(false);
        // 🚀 TRIGGER NOTIF ERROR KONEKSI
        if (onNotify) onNotify('Koneksi Gagal', 'Gagal terhubung ke Server Python. Pastikan backend Flask sudah menyala.', 'warning');
      });
  };
  
  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSearch = () => {
    fetchStudents(`?q=${search}&search_type=${searchType}`);
    let algoName = '';
    
    if (searchType === 'nama') { setActiveAlgo('linear'); algoName = 'Linear Search'; }
    else if (searchType === 'nim') { setActiveAlgo('binary'); algoName = 'Binary Search'; }
    else if (searchType === 'jurusan') { setActiveAlgo('sequential'); algoName = 'Sequential Search'; }

    // 🚀 TRIGGER NOTIF PENCARIAN
    if (onNotify) onNotify('Pencarian Selesai', `Algoritma ${algoName} berhasil mengeksekusi pencarian data.`, 'info');
  };

  const handleSort = (type: 'ipk' | 'nim' | 'semester') => {
    if (type === 'semester') {
      const sortedData = mergeSort([...students]); 
      setStudents(sortedData);
      setActiveAlgo('merge'); 
      setLangkah(Math.ceil(students.length * Math.log2(students.length || 1)));
      // 🚀 TRIGGER NOTIF SORTING MERGE
      if (onNotify) onNotify('Pengurutan Selesai', 'Data diurutkan dengan algoritma Merge Sort (Semester).', 'success');
    } else {
      fetchStudents(`?sort=${type}`);
      if (type === 'ipk') { 
        setActiveAlgo('bubble'); 
        // 🚀 TRIGGER NOTIF SORTING BUBBLE
        if (onNotify) onNotify('Pengurutan Selesai', 'Data diurutkan dengan algoritma Bubble Sort (IPK).', 'success');
      }
      else if (type === 'nim') { 
        setActiveAlgo('selection'); 
        // 🚀 TRIGGER NOTIF SORTING SELECTION
        if (onNotify) onNotify('Pengurutan Selesai', 'Data diurutkan dengan algoritma Selection Sort (NIM).', 'success');
      }
    }
  };

  const getIpkColor = (ipk: number) => {
    if (ipk >= 3.5) return 'text-emerald-400';
    if (ipk >= 3.0) return 'text-amber-400';
    return 'text-rose-400';
  };

  const merge = (left: Student[], right: Student[]) => {
    let result: Student[] = [];
    let leftIndex = 0;
    let rightIndex = 0;

    while (leftIndex < left.length && rightIndex < right.length) {
      if (Number(left[leftIndex].semester) <= Number(right[rightIndex].semester)) {
        result.push(left[leftIndex]);
        leftIndex++;
      } else {
        result.push(right[rightIndex]);
        rightIndex++;
      }
    }
    return result.concat(left.slice(leftIndex)).concat(right.slice(rightIndex));
  };

  const mergeSort = (data: Student[]): Student[] => {
    if (data.length <= 1) return data;
    const mid = Math.floor(data.length / 2);
    const left = data.slice(0, mid);
    const right = data.slice(mid);
    return merge(mergeSort(left), mergeSort(right));
  };

  const getAlgoDetails = (algo: string, stepCount: number, dataSize: number) => {
    const details: Record<string, any> = {
      'linear': {
        title: 'Linear Search',
        desc: 'Mencari dengan mengecek data dari urutan teratas ke bawah.',
        time: 'O(n)', color: 'text-blue-400', icon: '🔍',
        complexityDesc: 'Waktu pemrosesan bertambah secara linier. Jika data mahasiswa bertambah 10x lipat, waktu/langkah pencariannya juga maksimal bertambah 10x lipat.',
        dynamicSteps: [
          `Sistem mulai mengecek nama mahasiswa dari baris pertama (indeks 0).`,
          `Setiap baris dicek: "Apakah ini nama yang dicari?".`,
          `Karena algoritma mencatat tepat ${stepCount} langkah, artinya sistem membutuhkan ${stepCount} kali pengecekan sebelum menemukan kecocokan.`
        ]
      },
      'sequential': {
        title: 'Sequential Search',
        desc: 'Mengecek setiap jurusan secara berurutan untuk mengumpulkan kecocokan.',
        time: 'O(n)', color: 'text-teal-400', icon: '👀',
        complexityDesc: 'Waktu pemrosesan proporsional dengan jumlah data. Semakin banyak data, semakin banyak baris yang harus diperiksa satu per satu.',
        dynamicSteps: [
          `Sistem memindai total ${dataSize} data mahasiswa yang tampil saat ini.`,
          `Setiap baris jurusan diperiksa satu per satu tanpa terlewat.`,
          `Tercatat ${stepCount} langkah operasi yang dihabiskan CPU untuk mengumpulkan semua mahasiswa dengan jurusan tersebut.`
        ]
      },
      'binary': {
        title: 'Binary Search',
        desc: 'Sangat cepat! Algoritma membelah data menjadi dua terus-menerus karena NIM sudah terurut.',
        time: 'O(log n)', color: 'text-indigo-400', icon: '⚡',
        complexityDesc: 'Sangat efisien! Walaupun data bertambah ribuan, penambahan langkah komputasinya sangat lambat karena data selalu dibelah dua.',
        dynamicSteps: [
          `Sistem tidak mengecek dari urutan pertama, melainkan langsung menebak nilai tengah dari data.`,
          `Jika NIM kurang dari tebakan, sistem langsung membuang separuh data yang lebih besar.`,
          `Luar biasa efisien! Dari puluhan data, algoritma hanya perlu membelah rentang sebanyak ${stepCount} langkah (kali) untuk menemukan NIM secara presisi.`
        ]
      },
      'bubble': {
        title: 'Bubble Sort',
        desc: 'Mengurutkan IPK dengan membandingkan dua data bersebelahan dan menukarnya (swap) jika posisinya salah.',
        time: 'O(n²)', color: 'text-amber-400', icon: '🫧',
        complexityDesc: 'Kurang efisien untuk data skala besar. Waktu proses adalah kuadrat dari jumlah data (contoh: 10 data butuh hingga 100 langkah).',
        dynamicSteps: [
          `Sistem membandingkan IPK mahasiswa ke-1 dan ke-2. Jika posisinya salah, ditukar (swap).`,
          `Proses "bandingkan dan tukar" ini menjalar ke baris ke-3, ke-4, hingga akhir tabel.`,
          `Untuk memastikan seluruh urutan IPK rapi, algoritma ini telah melakukan total komparasi dan pertukaran sebanyak ${stepCount} langkah di belakang layar.`
        ]
      },
      'selection': {
        title: 'Selection Sort',
        desc: 'Mencari NIM terkecil dan langsung memindahkannya ke posisi paling depan.',
        time: 'O(n²)', color: 'text-rose-400', icon: '🎯',
        complexityDesc: 'Sama seperti Bubble Sort (kuadratik), namun sedikit lebih baik secara performa karena jumlah pertukaran (swap) data lebih sedikit.',
        dynamicSteps: [
          `Sistem memindai seluruh data untuk mencari NIM paling awal (terkecil).`,
          `Setelah ketemu, NIM tersebut dipindah ke indeks paling awal.`,
          `Dengan metode pemilihan ini, sistem mencatat ${stepCount} langkah operasi yang terjadi hingga semua NIM terurut sempurna.`
        ]
      },
      'merge': {
        title: 'Merge Sort',
        desc: 'Membelah data menjadi bagian terkecil, mengurutkan, lalu menggabungkannya kembali.',
        time: 'O(n log n)', color: 'text-emerald-400', icon: '🔄',
        complexityDesc: 'Sangat optimal dan stabil! Menggabungkan kecepatan logaritmik (log n) saat membelah data, dan linear (n) saat menggabungkan.',
        dynamicSteps: [
          `Data mahasiswa yang berjumlah ${dataSize} dibelah terus-menerus menjadi sub-grup kecil.`,
          `Sistem membandingkan semester dari tiap grup kecil tersebut.`,
          `Sistem kemudian menggabungkan (merge) kembali data tersebut secara terurut, disimulasikan selesai dalam sekitar ${stepCount} langkah komparasi.`
        ]
      }
    };
    return details[algo];
  };

  const activeDetails = activeAlgo ? getAlgoDetails(activeAlgo, langkah, students.length) : null;

  return (
    <div style={{ animation: 'fadeInUp 0.6s ease-out' }}>
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="relative flex-1 flex gap-2">
          <select 
            value={searchType}
            onChange={(e) => setSearchType(e.target.value)}
            className="bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 text-xs text-slate-300 focus:outline-none"
          >
            <option value="nama">Nama (Linear)</option>
            <option value="nim">NIM (Binary)</option>
            <option value="jurusan">Jurusan (Sequential)</option>
          </select>
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Ketik lalu tekan Enter..."
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl py-3 pl-4 pr-4 text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-400/50 transition-all"
            />
          </div>
          <button onClick={handleSearch} className="px-6 bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 rounded-xl hover:bg-cyan-500/30 transition-all font-medium text-sm">
            Cari
          </button>
        </div>

        <div className="flex gap-2">
          <button onClick={() => handleSort('ipk')} className="px-4 py-2 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-xl text-xs hover:bg-purple-500/20 transition-all">
            Sort (Bubble IPK)
          </button>
          <button onClick={() => handleSort('nim')} className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl text-xs hover:bg-indigo-500/20 transition-all">
            Sort (Selection NIM)
          </button>
          <button onClick={() => handleSort('semester')} className="px-4 py-2 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-xl text-xs hover:bg-pink-500/20 transition-all">
            Sort (Merge Semester)
          </button>
          <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs hover:bg-emerald-500/30 transition-all font-bold"> 
            + Tambah Mahasiswa
          </button>
          <button onClick={() => {setSearch(''); setActiveAlgo(''); setLangkah(0); fetchStudents();}} className="px-4 py-2 bg-white/[0.05] border border-white/[0.1] text-slate-300 rounded-xl text-xs hover:bg-white/[0.1]">
            Reset
          </button>
        </div>
      </div>

      <div className="flex justify-end mb-2">
          <span className="text-[11px] font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-full border border-cyan-500/20 shadow-[0_0_15px_rgba(0,229,255,0.1)]">
            ⚡ Algoritma diselesaikan dalam: <span className="font-bold text-white">{langkah}</span> langkah
          </span>
      </div>

      <div className="glass rounded-2xl overflow-hidden relative" style={{ boxShadow: '0 0 40px rgba(0, 229, 255, 0.04)' }}>
        {loading && <div className="absolute inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center text-cyan-400">Memproses Algoritma...</div>}
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02]">
                <th className="text-left px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500">NIM</th>
                <th className="text-left px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500">Nama</th>
                <th className="text-left px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500">Jurusan</th>
                <th className="text-left px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500">IPK</th>
                <th className="text-left px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-20 text-slate-500 italic">Data tidak tersedia.</td></tr>
              ) : (
                students.map((student) => (
                  <tr
                    key={student.nim}
                    onClick={() => setSelectedStudent(student)}
                    className="hover:bg-white/[0.03] cursor-pointer border-b border-white/[0.03] transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-cyan-400/80">{student.nim}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar size="sm" />
                        <span className="text-sm font-medium text-white">{student.nama}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{student.jurusan}</td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-bold ${getIpkColor(student.ipk)}`}>
                        {Number(student.ipk).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${student.status === 'Aktif' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'}`}>
                        {student.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {activeDetails && (
        <div className="mt-6 glass rounded-2xl p-6 border border-white/[0.08] backdrop-blur-md animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ boxShadow: '0 0 30px rgba(0, 0, 0, 0.3)' }}>
          <div className="flex flex-col md:flex-row items-start gap-5">
            <div className={`w-14 h-14 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center text-3xl shrink-0 ${activeDetails.color}`}>
              {activeDetails.icon}
            </div>
            <div className="flex-1">
              <h4 className={`text-xl font-bold font-[Outfit] mb-1 ${activeDetails.color}`}>
                Bedah Algoritma: {activeDetails.title}
              </h4>
              <p className="text-slate-400 text-sm leading-relaxed mb-4 max-w-3xl">
                {activeDetails.desc}
              </p>
              
              <div className="mb-5 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <h5 className="text-white text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className={activeDetails.color}>Kenapa Butuh {langkah} Langkah?</span>
                </h5>
                <ul className="space-y-3 text-sm text-slate-300">
                  {activeDetails.dynamicSteps.map((step: string, index: number) => (
                    <li key={index} className="flex gap-3">
                      <span className={`font-bold ${activeDetails.color}`}>0{index + 1}.</span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2 p-4 rounded-xl bg-[#0a0a20] border border-white/[0.05]">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] rounded-lg text-xs font-mono text-slate-300 border border-white/[0.08]">
                    <span className="text-slate-500">Time Complexity:</span>
                    <span className="text-white font-bold">{activeDetails.time}</span>
                  </span>
                  {activeAlgo === 'binary' && (
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-500/10 rounded-lg text-xs font-mono text-indigo-300 border border-indigo-500/20">
                      Syarat: Data Wajib Terurut
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 italic mt-1">
                  * {activeDetails.complexityDesc}
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

      <AddStudentModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onRefresh={() => {
          fetchStudents();
          // 🚀 TRIGGER NOTIF TAMBAH DATA
          if (onNotify) onNotify('Database Diperbarui', 'Data mahasiswa baru berhasil ditambahkan.', 'success');
        }} 
      />
      <StudentModal 
        student={selectedStudent as any} 
        onClose={() => setSelectedStudent(null)} 
      />
    </div>
  );
}