import {createContext,useCallback,useContext,useEffect,useMemo,useState} from 'react';

const ThemeContext=createContext(null);
const STORAGE_KEY='zozo-theme';

export function useTheme(){
 const value=useContext(ThemeContext);
 if(!value)throw new Error('useTheme은 ThemeProvider 내부에서 사용해야 합니다.');
 return value;
}

// The document and the button consume the same shared state independently.
function ThemeDocumentSync(){
 const {dark}=useTheme();
 useEffect(()=>{
  const theme=dark?'dark':'light';
  document.documentElement.dataset.theme=theme;
  try{localStorage.setItem(STORAGE_KEY,theme)}catch{/* Theme still works if storage is blocked. */}
 },[dark]);
 return null;
}
export function ThemeProvider({children}){
 const [dark,setDark]=useState(()=>{
  try{return localStorage.getItem(STORAGE_KEY)==='dark'}catch{return false}
 });
 const toggleTheme=useCallback(()=>setDark(previous=>!previous),[]);
 const value=useMemo(()=>({dark,toggleTheme}),[dark,toggleTheme]);
 return <ThemeContext.Provider value={value}>
  <ThemeDocumentSync/>
  {children}
 </ThemeContext.Provider>;
}
