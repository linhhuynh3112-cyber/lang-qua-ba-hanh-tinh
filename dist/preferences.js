// A blocked preference must not prevent reaching recovery and file export.
export const preferences={
 getItem(key){try{return localStorage.getItem(key);}catch{return null;}},
 setItem(key,value){try{localStorage.setItem(key,value);}catch{/* Optional setting only. */}}
};
