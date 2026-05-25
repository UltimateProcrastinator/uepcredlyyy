function InputField({ label, type = "text", placeholder, name, className, value, onChange }) {
    return (
        <div className={className}>
            <label htmlFor={name}>{label}</label>
            <input type={type} name={name} id={name}placeholder={placeholder} value={value} onChange={onChange} required/>
        </div>
    );
}

export default InputField;