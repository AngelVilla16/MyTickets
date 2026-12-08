interface buttonProps{
    className?:string,
    textBtn?:string,
    onClick?:()=>void,
    type?: "button" | "submit" | "reset",
    disabled?: boolean,
}

export default function Button({className, textBtn, onClick, type, disabled}: buttonProps){
    return(
        <button className={className} type={type} onClick={onClick} disabled={disabled}>
            {textBtn}
        </button>
    );
}
