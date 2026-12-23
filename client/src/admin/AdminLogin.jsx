import {Link, useNavigate} from 'react-router-dom'
import {useDispatch} from 'react-redux'
import {resetStatus} from '../features/UserSlice'
import './admin.css'
import {useState} from 'react'
import {login} from '../features/UserSlice'
import imgFacilityPhoto from './images/703b2181fd329179.png'
import imgPersonStanding from './images/b1d5bef4325ae06e.svg'
import imgLockKeyhole from './images/4c82344ad99738fa.svg'

export default function AdminLogin() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = data.get('email').trim()
    setBusy(true)
    const result = await dispatch(login({email,password:data.get('password')}))
    setBusy(false)
    if (!login.fulfilled.match(result) || result.payload.user?.role !== 'admin') {
      dispatch(resetStatus())
      setError('Login failed. Check your credentials and administrator access.')
      return
    }
    if(data.has('remember')) localStorage.setItem('sportAdminEmail',email)
    else localStorage.removeItem('sportAdminEmail')
    navigate('/admin/dashboard',{replace:true})
  }
  return (
    <div className="sportAdmin sb0" data-name="Login admin· Desktop">
      <div className="sb54" data-name="Navigation">
        <div className="sb2" data-name="SportBook brand">
          <div className="sb3" data-name="person-standing">
            <img alt="" className="sb4" src={imgPersonStanding} />
          </div>
          <p className="sb5">
            SportBook
          </p>
        </div>
      </div>
      <div className="sb11" data-name="Page layout">
        <div className="sb55" data-name="Page content">
          <div className="sb56" data-name="Login area">
            <div className="sb57" data-name="Login content">
              <div className="sb58" data-name="Welcome image">
                <div className="sb59" data-name="Facility photo">
                  <img alt="" className="sb60" src={imgFacilityPhoto} />
                </div>
                <div className="sb20" data-name="Page heading">
                  <div className="sb21" data-name="Heading">
                    <p className="sb22">
                      Your next game starts here.
                    </p>
                    <p className="sb23">
                      Book the best sports facilities across Oman.
                    </p>
                  </div>
                </div>
              </div>
              <form onSubmit={submit} className="sb61" data-name="Panel">
                <p className="sb62">
                  Welcome back
                </p>
                <p className="sb63">
                  Log in to manage your bookings and get back to playing.
                </p>
                <div className="sb64" data-name="Tabs">
                  <div className="sb65" data-name="Tab">
                    <p className="sb66">
                      Admin
                    </p>
                  </div>
                  <div className="sb67" data-name="Tab">
                    <p className="sb68"><Link to="/">User</Link></p>
                  </div>
                </div>
                <div className="sb69" data-name="Form field">
                  <p className="sb70">
                    ID
                  </p>
                  <input type="email" name="email" required aria-label="Admin email" placeholder="Email" defaultValue={localStorage.getItem("sportAdminEmail") || ""} className="sb71" data-name="Input" />
                </div>
                <div className="sb69" data-name="Form field">
                  <p className="sb70">
                    Password
                  </p>
                  <div className="sb72" data-name="Input">
                    <div className="sb14" data-name="lock-keyhole">
                      <img alt="" className="sb4" src={imgLockKeyhole} />
                    </div>
                    <input required type="password" name="password" aria-label="Password" placeholder="••••••••" />
                  </div>
                </div>
                <div className="sb45" data-name="Login preferences">
                  <div className="sb74" data-name="Choice">
                    <input type="checkbox" name="remember" aria-label="Remember me" defaultChecked={!!localStorage.getItem("sportAdminEmail")} className="sb75" data-name="Checkbox" />
                    <p className="sb76">
                      Remember me
                    </p>
                  </div>
                  <p className="sb77"><Link to="/forgotpassword">Forgot Password?</Link></p>
                </div>
                <button disabled={busy} className="sb78" data-name="Action">
                  <p className="sb79">
                    Login
                  </p>
                </button>{error && <p role="alert">{error}</p>}
                <p className="sb80">
                  Players book and review facilities. Admin accounts are assigned by the service; public sign-up does not grant admin access.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
      <div className="sb81" data-name="Footer">
        <p className="sb82">
          © 2026 SportBook · Oman
        </p>
        <p className="sb83">{`Help   ·   Privacy`}</p>
      </div>
    </div>
  );
}
