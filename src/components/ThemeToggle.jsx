import {useTheme} from '../context/ThemeContext.jsx';

export default function ThemeToggle(){
 const {dark,toggleTheme}=useTheme();
 return <button className="theme" onClick={toggleTheme} aria-label={dark?'밝은 테마로 전환':'어두운 테마로 전환'}>{dark?'☀':'☾'}</button>;
}
