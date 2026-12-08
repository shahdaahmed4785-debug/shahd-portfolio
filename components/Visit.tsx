'use client';
import {useEffect} from 'react';
export default function Visit(){useEffect(()=>{try{if(sessionStorage.getItem('visit'))return;sessionStorage.setItem('visit','1');fetch('/api/visit',{method:'POST',keepalive:true}).then(r=>{if(!r.ok)sessionStorage.removeItem('visit')}).catch(()=>{try{sessionStorage.removeItem('visit')}catch{}})}catch{/* analytics is optional */}},[]);return null}
