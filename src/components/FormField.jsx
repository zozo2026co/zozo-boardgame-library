// Shared label, form control, and field-level validation message.
export default function FormField({name,label,error,children}){
 return <label className="field" htmlFor={name}><span>{label}</span>{children}{error&&<small className="error" role="alert">{error}</small>}</label>;
}
