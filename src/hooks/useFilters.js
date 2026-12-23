import {useMemo,useState} from 'react';
import {filterGames} from '../lib/games.js';
export function useFilters(games){const [filters,setFilters]=useState({query:'',category:'',difficulty:''});const filtered=useMemo(()=>filterGames(games,filters),[games,filters]);return {filters,setFilters,filtered};}
