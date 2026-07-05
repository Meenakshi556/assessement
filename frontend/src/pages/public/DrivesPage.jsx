import { useEffect,useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const DrivesPage=()=>{
 const [drives,setDrives]=useState([]); const [loading,setLoading]=useState(true);
 useEffect(()=>{api.get('/drives/public').then(({data})=>setDrives(data.data)).finally(()=>setLoading(false));},[]);
 return <div className="mx-auto max-w-7xl px-4 py-10">
  <div className="assessment-section-head"><p className="assessment-kicker">Hiring drives</p><h1 className="text-3xl font-bold text-slate-950">Published college hiring drives</h1><p className="mt-2 text-slate-600">Choose your college drive to register. The college is fixed by the hiring team.</p></div>
  <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
   {drives.map(d=><article key={d.id} className="assessment-drive-card"><div><span className="assessment-status">Published</span><span className="text-sm font-semibold text-slate-500">{d.assessment_type}</span></div><h2>{d.drive_title}</h2><p>{d.college_name}</p><p>{d.location} · {d.drive_datetime?new Date(d.drive_datetime).toLocaleString():'Schedule to be announced'}</p><p>{d.company_name} · {d.job_role}</p><Link className="btn btn-primary mt-4" to={`/register?drive=${d.id}`}>Register Candidate</Link></article>)}
   {!drives.length&&!loading&&<div className="notes-alert">No published hiring drives are available.</div>}
   {loading&&<div>Loading hiring drives...</div>}
  </div>
 </div>;
};
export default DrivesPage;
