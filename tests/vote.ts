import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Vote } from "../target/types/vote";


import { expect } from "chai";
import {
  getOrCreateAssociatedTokenAccount,
  getAccount,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import NodeWallet from "@project-serum/anchor/dist/cjs/nodewallet";

const SEEDS={
  TREASURY_CONFIG:"treasury_config",
  X_MINT:"x_mint",
  SOL_VAULT:"sol_vault",
  MINT_AUTHORITY:"mint_authority",
}as const;

const findpda = (programId: anchor.web3.PublicKey, seeds: (Buffer | Uint8Array)[]): anchor.web3.PublicKey => {
const [pda,bump] = anchor.web3.PublicKey.findProgramAddressSync(seeds, programId);
return pda;
}

describe("vote", () => {
  // Configure the client to use the local cluster.
    const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.vote as Program<Vote>;

  const adminwallet = (provider.wallet as NodeWallet).payer;
  let treasuryConfigPda: anchor.web3.PublicKey;
  let xMintPda: anchor.web3.PublicKey;
  let solVaultPda: anchor.web3.PublicKey;
  let mintAuthorityPda: anchor.web3.PublicKey;

  beforeEach(async () => {
    treasuryConfigPda = findpda(program.programId,
      [anchor.utils.bytes.utf8.encode(SEEDS.TREASURY_CONFIG)] );
    xMintPda = findpda(program.programId,
      [anchor.utils.bytes.utf8.encode(SEEDS.X_MINT)] );
    solVaultPda = findpda(program.programId,
      [anchor.utils.bytes.utf8.encode(SEEDS.SOL_VAULT)] );
    mintAuthorityPda = findpda(program.programId,
      [anchor.utils.bytes.utf8.encode(SEEDS.MINT_AUTHORITY)] );

      
  });

  it("Is initialized Treasury !", async () => {
    // Add your test here.
    const solPrice=new anchor.BN(1000_000_000);
    const tokensPerPurchase=new anchor.BN(1000_000_000);

    console.log("treasuryConfigPda", treasuryConfigPda);
    // this will give error that unless acoount is created it cannot be fetched
    // const treasuryAccountb=await program.account.treasuryConfig.fetch(treasuryConfigPda);
    // console.log("Treasury Account Data:", treasuryAccountb);


    const tx = await program.methods.initializeTreasry(solPrice, tokensPerPurchase).accounts({
      // treasuryConfigAccount: anchor.web3.Keypair.generate().publicKey,
      // authority: provider.wallet.publicKey,
      // xMint: anchor.web3.Keypair.generate().publicKey,
      treasuryConfigAccount: treasuryConfigPda,
      authority: adminwallet.publicKey,
      xMint: xMintPda,

    }).rpc();
    console.log("Your transaction signature", tx);
    const treasuryAccounta=await program.account.treasuryConfig.fetch(treasuryConfigPda);
    console.log("Treasury Account Data:", treasuryAccounta);

    //test case 
    expect(treasuryAccounta.authority.toBase58()).to.equal(adminwallet.publicKey.toBase58());
    expect(treasuryAccounta.solPrice.toNumber()).to.equal(solPrice.toNumber());
    expect(treasuryAccounta.tokensPerPurchase.toNumber()).to.equal(tokensPerPurchase.toNumber());
    expect(treasuryAccounta.xMint.toBase58()).to.equal(xMintPda.toBase58());
  });
});
