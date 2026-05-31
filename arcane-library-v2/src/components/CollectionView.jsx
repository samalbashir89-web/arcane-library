import { useState } from 'react';

const BOOKS_BY_WORLD = {
  egyptian: [
    { title: 'Book of the Dead', author: 'Ancient Scribes', year: '1550 BCE', desc: 'Spells and incantations to guide the soul through the Duat.' },
    { title: 'The Contendings of Horus and Set', author: 'Unknown', year: '1160 BCE', desc: 'The great battle for the throne of Egypt.' },
    { title: 'Hymn to Osiris', author: 'Temple Priests', year: '1400 BCE', desc: 'Sacred verses celebrating the lord of the underworld.' },
    { title: 'The Amduat', author: 'Royal Scribes', year: '1500 BCE', desc: 'Twelve hours of the journey through the underworld.' },
    { title: 'Pyramid Texts', author: 'Unknown', year: '2400 BCE', desc: 'Oldest religious texts in the world, carved in pyramid chambers.' },
    { title: 'Legend of Ra and Isis', author: 'Unknown', year: '1350 BCE', desc: 'How Isis tricked Ra into revealing his secret name.' },
  ],
  greek: [
    { title: 'Theogony', author: 'Hesiod', year: '700 BCE', desc: 'The birth of the gods and the origin of the cosmos.' },
    { title: 'The Iliad', author: 'Homer', year: '750 BCE', desc: 'Ten years of war at Troy and the wrath of Achilles.' },
    { title: 'The Odyssey', author: 'Homer', year: '725 BCE', desc: 'Odysseus\' long voyage home from the Trojan War.' },
    { title: 'Works and Days', author: 'Hesiod', year: '700 BCE', desc: 'The Five Ages of Man and the myth of Prometheus.' },
    { title: 'Homeric Hymns', author: 'Unknown', year: '650 BCE', desc: 'Sacred songs celebrating the Olympian gods.' },
    { title: 'Metamorphoses', author: 'Ovid', year: '8 CE', desc: 'Stories of divine transformations across Greek myth.' },
  ],
  norse: [
    { title: 'Prose Edda', author: 'Snorri Sturluson', year: '1220 CE', desc: 'The definitive guide to Norse mythology and cosmology.' },
    { title: 'Poetic Edda', author: 'Unknown', year: '1270 CE', desc: 'Ancient poems about gods, giants, and the end of worlds.' },
    { title: 'Völsunga Saga', author: 'Unknown', year: '1270 CE', desc: 'The legend of Sigurd the dragon-slayer and his cursed gold.' },
    { title: 'Gesta Danorum', author: 'Saxo Grammaticus', year: '1200 CE', desc: 'Danish history woven with myths of gods and heroes.' },
    { title: 'Njáls Saga', author: 'Unknown', year: '1280 CE', desc: 'A fifty-year blood feud in Iceland\'s age of gods.' },
    { title: 'The Silmarillion', author: 'J.R.R. Tolkien', year: '1977', desc: 'A modern mythology rooted in Norse and Celtic tradition.' },
  ],
  indian: [
    { title: 'Mahabharata', author: 'Vyasa', year: '400 BCE', desc: 'The world\'s longest epic — war, dharma, and cosmic duty.' },
    { title: 'Ramayana', author: 'Valmiki', year: '500 BCE', desc: 'Rama\'s exile and the battle to rescue Sita from Lanka.' },
    { title: 'Bhagavad Gita', author: 'Vyasa', year: '200 BCE', desc: 'Krishna\'s counsel to Arjuna on the eve of battle.' },
    { title: 'Puranas', author: 'Various', year: '300 CE', desc: 'Ancient texts encoding the lore of Hindu gods and creation.' },
    { title: 'Devi Mahatmya', author: 'Markandeya', year: '600 CE', desc: 'The glory of the Goddess and her conquest of the demon Mahishasura.' },
    { title: 'Panchatantra', author: 'Vishnu Sharma', year: '300 BCE', desc: 'Wisdom fables from ancient India, ancestors of Aesop.' },
  ],
  mesopotamian: [
    { title: 'Epic of Gilgamesh', author: 'Sin-leqi-unninni', year: '2100 BCE', desc: 'The world\'s oldest epic — a king who sought immortality.' },
    { title: 'Enuma Elish', author: 'Unknown', year: '1100 BCE', desc: 'The Babylonian creation myth and the victory of Marduk.' },
    { title: 'Descent of Inanna', author: 'Unknown', year: '1900 BCE', desc: 'The goddess journeys to the underworld and returns transformed.' },
    { title: 'Atrahasis Epic', author: 'Unknown', year: '1700 BCE', desc: 'The great flood and the creation of humankind.' },
    { title: 'Hymn to Ishtar', author: 'Unknown', year: '2000 BCE', desc: 'Praises to the goddess of love, beauty and war.' },
    { title: 'Legend of Etana', author: 'Unknown', year: '2400 BCE', desc: 'A shepherd king who flew to heaven on an eagle\'s back.' },
  ],
  celtic: [
    { title: 'The Mabinogion', author: 'Unknown', year: '1200 CE', desc: 'Welsh tales of magic, heroes and otherworldly realms.' },
    { title: 'Book of Invasions', author: 'Unknown', year: '1100 CE', desc: 'How six mythical races came to Ireland in ages past.' },
    { title: 'Táin Bó Cúailnge', author: 'Unknown', year: '700 CE', desc: 'The cattle raid of Cooley and the hero Cú Chulainn.' },
    { title: 'The Voyage of Bran', author: 'Unknown', year: '700 CE', desc: 'Bran sets sail to find the Land of Women beyond the sea.' },
    { title: 'Cath Maige Tuired', author: 'Unknown', year: '900 CE', desc: 'The battle between the Tuath Dé and the Fomorians.' },
    { title: 'The Children of Lir', author: 'Unknown', year: '900 CE', desc: 'Four royal children cursed to live as swans for 900 years.' },
  ],
};

const DEFAULT_BOOKS = [
  { title: 'Myths of the World', author: 'Various', year: 'Ancient', desc: 'A compendium of mythological traditions from across civilizations.' },
  { title: 'The Hero with a Thousand Faces', author: 'Joseph Campbell', year: '1949', desc: 'The monomyth: the universal journey of the hero.' },
  { title: 'Gods, Heroes, and Myth', author: 'Various', year: 'Various', desc: 'Foundational stories from the world\'s great mythological traditions.' },
];

export default function CollectionView({ world, onBack }) {
  const [search, setSearch] = useState('');
  const [activeBook, setActiveBook] = useState(null);

  const books = world ? (BOOKS_BY_WORLD[world.id] || DEFAULT_BOOKS) : DEFAULT_BOOKS;
  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  const color = world?.color || '#c9a84c';
  const glow  = world?.glow  || '#f0d080';
  const bg    = world?.bg    || 'linear-gradient(160deg, #1a1208 0%, #0a0804 100%)';

  return (
    <div style={{
      width:'100vw', height:'100vh',
      background: bg,
      overflow:'hidden', position:'relative',
    }}>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .book-card { transition: background 0.25s, border-color 0.25s, box-shadow 0.25s; }
        .book-card:hover {
          background: rgba(255,255,255,0.06) !important;
          border-color: ${glow}55 !important;
          box-shadow: 0 4px 24px ${color}22;
        }
      `}</style>

      {/* Background glow */}
      <div style={{
        position:'absolute', inset:0,
        background:`radial-gradient(ellipse at 50% 30%, ${color}18 0%, transparent 65%)`,
        pointerEvents:'none',
      }} />

      {/* Particle dust */}
      {[...Array(12)].map((_, i) => (
        <div key={i} style={{
          position:'absolute',
          width:1.5, height:1.5, borderRadius:'50%',
          background: glow,
          opacity: 0.3,
          left:`${10 + (i * 7.3) % 80}%`,
          top:`${10 + (i * 6.1) % 70}%`,
          animation:`dustMythFloat ${8 + (i * 1.5) % 10}s ${i * 0.8}s ease-in-out infinite`,
          pointerEvents:'none',
        }} />
      ))}

      {/* Header */}
      <div style={{
        position:'absolute', top:0, left:0, right:0,
        height:80,
        borderBottom:`1px solid ${color}22`,
        background:'rgba(0,0,0,0.4)',
        backdropFilter:'blur(8px)',
        display:'flex', alignItems:'center',
        padding:'0 40px', gap:24, zIndex:20,
      }}>
        <button onClick={onBack} style={{
          color: glow, fontSize:20, opacity:0.7,
          cursor:'pointer', background:'none', border:'none',
          display:'flex', alignItems:'center', gap:8,
        }}>
          ‹
          <span style={{ fontSize:9, letterSpacing:3, textTransform:'uppercase', color: glow, opacity:0.7 }}>
            Back
          </span>
        </button>

        <div style={{ flex:1, textAlign:'center' }}>
          <div style={{
            fontSize:20, letterSpacing:6, textTransform:'uppercase',
            color: glow, textShadow:`0 0 20px ${color}`,
            fontFamily:'Georgia, serif',
          }}>
            {world ? world.label : 'Mythology'} Collection
          </div>
          {world && (
            <div style={{ fontSize:9, letterSpacing:3, color:`${glow}77`, textTransform:'uppercase', marginTop:3 }}>
              {world.sub}
            </div>
          )}
        </div>

        {/* Search */}
        <div style={{ position:'relative', width:220 }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search texts..."
            style={{
              width:'100%', padding:'8px 14px 8px 32px',
              background:'rgba(255,255,255,0.05)',
              border:`1px solid ${color}33`,
              borderRadius:4,
              color: glow, fontSize:11, letterSpacing:1,
              outline:'none', fontFamily:'Georgia, serif',
            }}
          />
          <span style={{
            position:'absolute', left:10, top:'50%', transform:'translateY(-50%)',
            color:`${glow}55`, fontSize:12, pointerEvents:'none',
          }}>⌕</span>
        </div>
      </div>

      {/* Book grid */}
      <div style={{
        position:'absolute', top:80, bottom:0, left:0, right:0,
        overflowY:'auto', padding:'32px 40px',
        scrollbarWidth:'thin',
      }}>
        {/* World symbol header */}
        <div style={{ textAlign:'center', marginBottom:32, animation:'fadeUp 0.5s ease both' }}>
          <div style={{ fontSize:48, marginBottom:12, filter:`drop-shadow(0 0 16px ${glow})` }}>
            {world?.symbol || '✦'}
          </div>
          <div style={{ fontSize:10, letterSpacing:4, color:`${glow}66`, textTransform:'uppercase' }}>
            {filtered.length} Texts Available
          </div>
        </div>

        <div style={{
          display:'grid',
          gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))',
          gap:16,
        }}>
          {filtered.map((book, i) => (
            <div
              key={i}
              className="book-card"
              onClick={() => setActiveBook(activeBook === i ? null : i)}
              style={{
                padding:'20px 22px',
                background: activeBook === i ? `${color}18` : 'rgba(255,255,255,0.03)',
                border:`1px solid ${activeBook === i ? glow + '55' : color + '22'}`,
                borderRadius:6,
                cursor:'pointer',
                animation:`fadeUp 0.4s ${i * 0.05}s ease both`,
              }}
            >
              {/* Book spine color */}
              <div style={{
                width:3, height:'100%', position:'absolute',
                left:0, top:0, background: glow,
                opacity: activeBook === i ? 0.5 : 0.15,
                borderRadius:'3px 0 0 3px',
              }} />

              <div style={{ paddingLeft:8, position:'relative' }}>
                <div style={{
                  fontSize:13, color: glow, letterSpacing:0.5, lineHeight:1.4,
                  fontFamily:'Georgia, serif', marginBottom:6,
                }}>
                  {book.title}
                </div>
                <div style={{ fontSize:9, color:`${glow}66`, letterSpacing:2, textTransform:'uppercase', marginBottom:8 }}>
                  {book.author} · {book.year}
                </div>
                {activeBook === i && (
                  <div style={{ fontSize:10, color:'rgba(255,255,255,0.55)', lineHeight:1.7, marginTop:8, borderTop:`1px solid ${color}22`, paddingTop:10 }}>
                    {book.desc}
                  </div>
                )}
                <div style={{
                  marginTop:10, display:'flex', gap:8,
                }}>
                  <span style={{
                    fontSize:8, letterSpacing:2, color:`${glow}55`,
                    border:`1px solid ${color}22`, borderRadius:2,
                    padding:'3px 8px', textTransform:'uppercase',
                  }}>
                    Read
                  </span>
                  <span style={{
                    fontSize:8, letterSpacing:2, color:`${glow}55`,
                    border:`1px solid ${color}22`, borderRadius:2,
                    padding:'3px 8px', textTransform:'uppercase',
                  }}>
                    Bookmark
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign:'center', padding:60, color:`${glow}44`, fontSize:12, letterSpacing:2 }}>
            No texts found.
          </div>
        )}

        <div style={{ height:40 }} />
      </div>
    </div>
  );
}
