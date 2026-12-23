import {Link} from 'react-router-dom'
import {useSelector} from 'react-redux'
import team from './team.json'

export default function About(){
  const {email,role}=useSelector(s=>s.user.user)
  const home=!email?'/':role==='admin'?'/admin/dashboard':'/home'
  return <div className="min-vh-100" style={{background:'#f5f6f8'}}>
    <nav className="d-flex align-items-center gap-4 flex-wrap px-4 py-3" style={{background:'#061e30'}}>
      <Link className="text-white text-decoration-none fw-bold" to={home}>SportBook</Link>
      <Link className="text-white text-decoration-none" to={home}>{email?'Home':'Login'}</Link>
      {role==='user'&&<><Link className="text-white text-decoration-none" to="/facilities">Facilities</Link><Link className="text-white text-decoration-none" to="/mybookings">My Bookings</Link><Link className="text-white text-decoration-none" to="/editprofile">Profile</Link></>}
      <span className="text-success">About</span>
    </nav>
    <main className="container py-4">
      <h2 className="fw-bold">About the Developers</h2>
      <p className="text-muted">SportBook · Sports facility booking in Oman · CSSE4103</p>
      <section className="bg-white border rounded p-4 mb-3">
        <h5>Project team</h5>
        {!team.members.length&&<p>Contributor names and responsibilities are pending confirmation.</p>}
        {team.members.map(m=><article className="my-3" key={m.name}><strong>{m.name}</strong><p>{m.role}</p></article>)}
        <div className="d-flex gap-3">{['figma','github','live'].map(key=>team[key]&&<a key={key} className="text-success" href={team[key]}>{({figma:'Prototype',github:'Repository',live:'Live site'})[key]}</a>)}</div>
      </section>
      <section className="bg-white border rounded p-4 mb-3">
        <h5>Design and AI assistance</h5>
        {team.tools.map(t=><p key={t.name}><b>{t.name}</b> · {t.purpose}</p>)}
      </section>
      <section className="bg-white border rounded p-4">
        <h5>References and libraries</h5>
        <div className="row">{Object.entries(team.references).map(([name,url])=><a key={name} className="col-md-4 py-1 text-success" href={url}>{name}</a>)}</div>
      </section>
    </main>
  </div>
}
