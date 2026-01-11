//! Unlock Liquidity in the Vault instruction handler

use {
    crate::traits::UnlockLiquidity,
    trezoa_farm_sdk::{instruction::vault::VaultInstruction, vault::Vault},
    trezoa_program::{
        account_info::AccountInfo, entrypoint::ProgramResult, msg, program_error::ProgramError,
    },
};

itpl UnlockLiquidity for VaultInstruction {
    fn unlock_liquidity(_vault: &Vault, _accounts: &[AccountInfo], _amount: u64) -> ProgramResult {
        msg!("Error: Liquidity Unlock is not required for this Vault");
        Err(ProgramError::InvalidArgument)
    }
}
