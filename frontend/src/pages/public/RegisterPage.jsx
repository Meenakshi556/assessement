import { useEffect,useState } from 'react';
import { useNavigate,useSearchParams,Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const RegisterPage=()=>{
 const [params]=useSearchParams(); const driveId=Number(params.get('drive')); const navigate=useNavigate(); const {register}=useAuth();
 const [drive,setDrive]=useState(null); const [form,setForm]=useState({registration_number:'',full_name:'',email:'',phone:'',branch:'Computer Science',year:'Final Year',gender:'Prefer not to say',password:''});
 const [confirm,setConfirm]=useState(''); const [error,setError]=useState(''); const [loading,setLoading]=useState(false);
 useEffect(()=>{api.get('/drives/public').then(({data})=>setDrive(data.data.find(d=>d.id===driveId)||null));},[driveId]);
 const set=(key,value)=>setForm(f=>({...f,[key]:value}));
 const submit=async e=>{e.preventDefault();setError('');if(!drive)return setError('Select a published hiring drive first.');if(form.password!==confirm)return setError('Passwords do not match.');setLoading(true);try{await register({...form,drive_id:drive.id,college:drive.college_name,college_name:drive.college_name,academic_year:form.year});navigate('/dashboard/candidate');}catch(err){setError(err.message);}finally{setLoading(false);}};
 if(!driveId)return <div className="mx-auto max-w-5xl px-4 py-10"><div className="notes-alert">Registration starts from a published college drive.</div><Link className="btn btn-primary mt-4" to="/drives">View Hiring Drives</Link></div>;
 return <div className="mx-auto max-w-5xl px-4 py-10"><div className="mb-6"><p className="assessment-kicker">Student registration</p><h1 className="text-3xl font-bold text-slate-950">Register for {drive?.drive_title||'hiring drive'}</h1></div>
 <form onSubmit={submit} className="panel grid gap-4 p-6 md:grid-cols-2">
  <input className="input" required placeholder="Registration Number" value={form.registration_number} onChange={e=>set('registration_number',e.target.value)}/><input className="input" required placeholder="Full Name" value={form.full_name} onChange={e=>set('full_name',e.target.value)}/>
  <input type="email" className="input" required placeholder="Email Address" value={form.email} onChange={e=>set('email',e.target.value)}/><input className="input" placeholder="Mobile Number" value={form.phone} onChange={e=>set('phone',e.target.value)}/>
  <input className="input" value={drive?.college_name||'Loading college...'} readOnly disabled title="College is fixed by the selected hiring drive"/><select className="select" value={form.branch} onChange={e=>set('branch',e.target.value)}><option>Computer Science</option><option>Information Technology</option><option>Electronics</option><option>Electrical</option><option>Mechanical</option></select>
  <select className="select" value={form.year} onChange={e=>set('year',e.target.value)}><option>Final Year</option><option>Pre Final Year</option></select><select className="select" value={form.gender} onChange={e=>set('gender',e.target.value)}><option>Prefer not to say</option><option>Female</option><option>Male</option><option>Other</option></select>
  <input type="password" className="input" required minLength="8" placeholder="Password" value={form.password} onChange={e=>set('password',e.target.value)}/><input type="password" className="input" required placeholder="Confirm Password" value={confirm} onChange={e=>setConfirm(e.target.value)}/>
  <div className="md:col-span-2"><button className="btn btn-primary w-full" disabled={loading||!drive}>{loading?'Submitting...':'Submit Registration'}</button>{error&&<p className="mt-3 text-sm text-primary-700">{error}</p>}</div>
 </form></div>;
};
export default RegisterPage;
