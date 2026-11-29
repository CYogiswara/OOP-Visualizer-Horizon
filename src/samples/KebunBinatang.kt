package kebunbinatang

abstract class Hewan(val nama: String, protected var umur: Int) {
    private var lapar: Boolean = true

    abstract fun bergerak(): String

    open fun makan(makanan: Makanan) {
        lapar = false
        println("$nama makan ${makanan.jenis}")
    }

    fun info(): String = "$nama ($umur tahun)"
}

interface Bersuara {
    fun suara(): String
}

interface Terbang {
    fun terbang(): String
}

open class Kucing(nama: String, umur: Int) : Hewan(nama, umur), Bersuara {
    override fun bergerak(): String = "$nama berjalan pelan"
    override fun suara(): String = "Meong!"
}

class Singa(nama: String, umur: Int, val kawanan: Kawanan) : Kucing(nama, umur) {
    override fun suara(): String = "Roarrr!"

    override fun makan(makanan: Makanan) {
        super.makan(makanan)
        println("$nama mengaum puas")
    }
}

class Burung(nama: String, umur: Int) : Hewan(nama, umur), Bersuara, Terbang {
    var warnaBulu: String = "Hijau"

    override fun bergerak(): String = terbang()
    override fun suara(): String = "Cuit cuit!"
    override fun terbang(): String = "$nama terbang tinggi"
}

data class Makanan(val jenis: String, val porsi: Int)

class Kawanan(val namaKawanan: String)

class Kandang(val kode: String) {
    private val penghuni: MutableList<Hewan> = mutableListOf()

    fun tambah(hewan: Hewan) {
        penghuni.add(hewan)
    }

    fun beriMakan() {
        val makanan = Makanan("Daging", 2)
        penghuni.forEach { it.makan(makanan) }
    }

    fun jumlah(): Int = penghuni.size
}

class Penjaga(val nama: String) {
    var gaji: Int = 0
    var shift: String = "Pagi"
    var kandangDijaga: Kandang? = null
    var catatan: String = ""

    fun jaga(kandang: Kandang) {
        kandangDijaga = kandang
    }

    fun bersihkan() { catatan += "bersih;" }
    fun periksaKesehatan() { catatan += "sehat;" }
    fun laporHarian() { println(catatan) }
    fun hitungGaji(): Int = gaji
    fun tukarShift() { shift = if (shift == "Pagi") "Malam" else "Pagi" }
    fun beliPakan(): Makanan = Makanan("Biji", 5)
    fun cetakTiket() { println("Tiket") }
    fun jualSouvenir() { println("Souvenir") }
    fun aturParkir() { println("Parkir") }
    fun kirimEmail() { println("Email") }
}

class Pengunjung(val nama: String)

object KebunBinatang {
    val kandangUtama = Kandang("A1")

    fun buka() {
        val penjaga = Penjaga("Budi")
        penjaga.jaga(kandangUtama)
        kandangUtama.tambah(Kucing("Tom", 3))
        kandangUtama.tambah(Burung("Kiki", 1))
        kandangUtama.tambah(Singa("Leo", 5, Kawanan("Pride Rock")))
        kandangUtama.beriMakan()
    }
}

fun main() {
    KebunBinatang.buka()
}
