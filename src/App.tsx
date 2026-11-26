import { Header } from './components/Header.tsx'
import { MemberCard } from './components/MemberCard.tsx'
import { useFamilyStore } from './hooks/useFamilyStore.ts'
import './App.css'

function App() {
  const { members, selectedMemberId, selectedMember, selectMember } = useFamilyStore()

  return (
    <>
      <Header member={selectedMember} />
      <main className="home">
        <section className="hero">
          <h1>Nuestra familia</h1>
          <p>Cada buena acción nos acerca a la recompensa.</p>
        </section>
        <section className="members" aria-labelledby="members-title">
          <h2 id="members-title">Miembros de la familia</h2>
          <div className="members__grid">
            {members.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                isActive={member.id === selectedMemberId}
                onSelect={selectMember}
              />
            ))}
          </div>
        </section>
      </main>
      <footer className="site-footer">Familia Ayala · Hecho en familia</footer>
    </>
  )
}

export default App
