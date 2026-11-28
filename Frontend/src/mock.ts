import type { Accommodation } from './data';
import gallery from './tietosivu.json';
import photos from './hakutulos.json';
import destinations from './etusivu.json';
export const cities = ['Kyoto','Barcelona','Paris','Tokyo'].map((name,i)=>({name,image:destinations[i]}));
const names = ['Kyoto Machiya Heritage Villa','Riverside Modern Suites','Zen Garden Ryokan','Barcelona City Apartment','Paris Garden Studio','Tokyo Urban Retreat'];
export const accommodations: Accommodation[] = names.map((title,i)=>({id:i+1,title,location:['Kyoto, Japan','Kyoto, Japan','Kyoto, Japan','Barcelona, Spain','Paris, France','Tokyo, Japan'][i],description:['A traditional-style townhouse with a peaceful courtyard and comfortable living spaces.','A modern suite with a bright living area and kitchenette.','A quiet retreat inspired by traditional Japanese hospitality.','A comfortable apartment for exploring the city.','A welcoming studio with a relaxing interior.','A convenient urban base for your next trip.'][i],price_per_night:[218,145,180,125,160,135][i],max_guests:[4,2,3,4,2,3][i],is_active:true,amenities:[{id:1,name:'Wi-Fi'},{id:2,name:'Air conditioning'}, {id:3,name:i===0?'Private bath':'Kitchenette'}],images:i===0?gallery: [photos[i%photos.length]],rating:[9.6,8.9,9.4,8.7,9.1,8.8][i],review_count:[412,280,195,74,92,108][i]}));
